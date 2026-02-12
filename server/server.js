require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'internship_portal';
const PORT = process.env.PORT || 3000;

let pool;
async function initDb() {
  // Ensure database exists, then create pool and users table
  try {
    const connection = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASS });
    await connection.query("CREATE DATABASE IF NOT EXISTS `" + DB_NAME + "`");
    await connection.end();

    pool = mysql.createPool({ host: DB_HOST, user: DB_USER, password: DB_PASS, database: DB_NAME, waitForConnections: true, connectionLimit: 10 });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        email VARCHAR(255) NOT NULL PRIMARY KEY,
        name VARCHAR(255),
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(32) DEFAULT 'student',
        phone VARCHAR(50),
        birth_date DATE,
        age INT,
        gender VARCHAR(32),
        qualification VARCHAR(255),
        company_name VARCHAR(255),
        contact_person VARCHAR(255),
        website VARCHAR(255),
        company_location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Database initialized');
  } catch (err) {
    console.error('DB init error', err);
    process.exit(1);
  }
}

app.post('/api/register', async (req, res) => {
  const {
    name, email, password, role,
    phone, birth_date, age, gender, qualification,
    company_name, contact_person, website, company_location
  } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
  if (password.length < 6) return res.status(400).json({ error: 'Password too short' });

  try {
    const [rows] = await pool.query('SELECT email FROM users WHERE email = ?', [email]);
    if (rows && rows.length) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO users (email, name, password_hash, role, phone, birth_date, age, gender, qualification, company_name, contact_person, website, company_location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [email, name || null, hash, role || 'student', phone || null, birth_date || null, age || null, gender || null, qualification || null, company_name || null, contact_person || null, website || null, company_location || null]
    );
    res.json({ email, name });
  } catch (err) {
    console.error('Register error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows || !rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    // Do not send password_hash back
    delete user.password_hash;
    res.json({ user });
  } catch (err) {
    console.error('Login error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, async () => {
  await initDb();
  console.log(`Server listening on http://localhost:${PORT}`);
});
