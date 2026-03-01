require('dotenv').config();
const express  = require('express');
const mysql    = require('mysql2/promise');
const bcrypt   = require('bcryptjs');
const cors     = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── DATABASE CONFIG ──────────────────────────────────────────
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';           // your MySQL Workbench password
const DB_NAME = process.env.DB_NAME || 'internship_portal';  // ✅ your DB
const PORT    = process.env.PORT    || 3000;

let pool;

async function initDb() {
  try {
    pool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASS,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10
    });

    // Test connection
    await pool.query('SELECT 1');
    console.log('✅ Connected to MySQL → internship_portal');

    // Auto-add verification columns if not already added
    // (safe to run every time - skips if column already exists)
    const safeAdd = async (col, def) => {
      try {
        await pool.query(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
        console.log(`  ➕ Column '${col}' added`);
      } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') {
          console.log(`  ✔  Column '${col}' already exists`);
        } else throw e;
      }
    };
    await safeAdd('is_verified', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER company_location');
    await safeAdd('verified_at', 'TIMESTAMP NULL DEFAULT NULL AFTER is_verified');

    console.log('✅ Database ready\n');
  } catch (err) {
    console.error('❌ DB connection error:', err.message);
    console.error('   Make sure MySQL Workbench is running!');
    process.exit(1);
  }
}

// ── REGISTER ─────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  const {
    name, email, password, role,
    phone, birth_date, age, gender, qualification,
    company_name, contact_person, website, company_location
  } = req.body || {};

  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
  if (password.length < 6)  return res.status(400).json({ error: 'Password must be 6+ characters' });

  try {
    const [exists] = await pool.query('SELECT email FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO users
         (email, name, password_hash, role, phone, birth_date, age, gender,
          qualification, company_name, contact_person, website, company_location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [email, name || null, hash, role || 'student',
       phone || null, birth_date || null, age || null,
       gender || null, qualification || null,
       company_name || null, contact_person || null,
       website || null, company_location || null]
    );
    res.json({ success: true, email, name });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── LOGIN ────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    if (!await bcrypt.compare(password, user.password_hash))
      return res.status(401).json({ error: 'Invalid credentials' });

    delete user.password_hash;
    res.json({ user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN: GET ALL USERS ─────────────────────────────────────
app.get('/api/admin/users', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT email, name, role, phone, age, gender, qualification,
              company_name, contact_person, website, company_location,
              is_verified, verified_at, created_at
       FROM users
       ORDER BY created_at DESC`
    );
    res.json({ users: rows });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN: DELETE USER ───────────────────────────────────────
app.delete('/api/admin/users/:email', async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM users WHERE email = ?', [req.params.email]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN: GRANT VERIFICATION BADGE ─────────────────────────
// POST /api/admin/verify-company
// Body: { "email": "hr@nexasofttech.com" }
app.post('/api/admin/verify-company', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Missing email' });

  try {
    const [rows] = await pool.query(
      'SELECT role FROM users WHERE email = ?', [email]
    );
    if (!rows.length)
      return res.status(404).json({ error: 'User not found' });
    if (rows[0].role !== 'company')
      return res.status(400).json({ error: 'This user is not a company account' });

    await pool.query(
      'UPDATE users SET is_verified = 1, verified_at = NOW() WHERE email = ?',
      [email]
    );
    console.log(`✅ Badge GRANTED to: ${email}`);
    res.json({ success: true, message: 'Verification badge granted', email });
  } catch (err) {
    console.error('Verify error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN: REVOKE VERIFICATION BADGE ────────────────────────
// POST /api/admin/unverify-company
// Body: { "email": "hr@nexasofttech.com" }
app.post('/api/admin/unverify-company', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Missing email' });

  try {
    const [result] = await pool.query(
      'UPDATE users SET is_verified = 0, verified_at = NULL WHERE email = ?',
      [email]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'User not found' });

    console.log(`❌ Badge REVOKED from: ${email}`);
    res.json({ success: true, message: 'Verification badge revoked', email });
  } catch (err) {
    console.error('Unverify error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PUBLIC: ALL VERIFIED COMPANIES ──────────────────────────
// Used by jobs page / student view to show badges
// GET /api/verified-companies
app.get('/api/verified-companies', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT email, name, company_name, company_location, website, verified_at
       FROM users
       WHERE role = 'company' AND is_verified = 1
       ORDER BY verified_at DESC`
    );
    res.json({ verified: rows });
  } catch (err) {
    console.error('Verified list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PUBLIC: CHECK ONE COMPANY ────────────────────────────────
// GET /api/is-verified/hr@nexasofttech.com
app.get('/api/is-verified/:email', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT is_verified, verified_at FROM users WHERE email = ?',
      [req.params.email]
    );
    if (!rows.length) return res.json({ verified: false });
    res.json({
      verified: rows[0].is_verified === 1,
      verified_at: rows[0].verified_at
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── START ────────────────────────────────────────────────────
app.listen(PORT, async () => {
  await initDb();
  console.log(`🚀 Server running → http://localhost:${PORT}`);
});