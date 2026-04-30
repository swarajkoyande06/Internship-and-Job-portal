require('dotenv').config();
const express = require('express');
const mysql   = require('mysql2/promise');
const bcrypt  = require('bcryptjs');
const cors    = require('cors');
const crypto  = require('crypto');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'internship_portal';
const PORT    = process.env.PORT    || 3000;

let pool;

// Simple token store (in-memory)
const sessions = new Map();
function createToken(email, role) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { email, role, expires: Date.now() + 7*24*60*60*1000 });
  return token;
}
function getSession(token) {
  if (!token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  if (Date.now() > s.expires) { sessions.delete(token); return null; }
  return s;
}

// Middleware: any logged-in user
function auth(req, res, next) {
  const token = (req.headers['authorization'] || '').replace('Bearer ', '').trim();
  const s = getSession(token);
  if (!s) return res.status(401).json({ error: 'Unauthorized' });
  req.session = s;
  next();
}

// Middleware: admin only  ← NEW
function adminAuth(req, res, next) {
  const token = (req.headers['authorization'] || '').replace('Bearer ', '').trim();
  const s = getSession(token);
  if (!s) return res.status(401).json({ error: 'Unauthorized' });
  if (s.role !== 'admin') return res.status(403).json({ error: 'Forbidden: Admins only' });
  req.session = s;
  next();
}

async function initDb() {
  pool = mysql.createPool({ host:DB_HOST, user:DB_USER, password:DB_PASS, database:DB_NAME, waitForConnections:true, connectionLimit:10 });
  try { await pool.query('SET GLOBAL max_allowed_packet = 67108864'); } catch(e) { console.log('Note: Could not set max_allowed_packet (needs SUPER privilege)'); }
  await pool.query('SELECT 1');
  console.log('Connected to MySQL');

  const safeAdd = async (table, col, def) => {
    try { await pool.query(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`); }
    catch(e) { if(e.code!=='ER_DUP_FIELDNAME') throw e; }
  };

  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    email VARCHAR(255) NOT NULL PRIMARY KEY,
    name VARCHAR(255), password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) DEFAULT 'student', phone VARCHAR(50),
    birth_date DATE, age INT, gender VARCHAR(32),
    qualification VARCHAR(255), skills TEXT, about TEXT,
    city VARCHAR(255), linkedin VARCHAR(500), github VARCHAR(500), pic LONGTEXT,
    company_name VARCHAR(255), contact_person VARCHAR(255),
    website VARCHAR(255), company_location VARCHAR(255), company_about TEXT,
    is_verified TINYINT(1) DEFAULT 0, verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  await safeAdd('users','skills','TEXT');
  await safeAdd('users','about','TEXT');
  await safeAdd('users','city','VARCHAR(255)');
  await safeAdd('users','linkedin','VARCHAR(500)');
  await safeAdd('users','github','VARCHAR(500)');
  await safeAdd('users','pic','LONGTEXT');
  await safeAdd('users','company_about','TEXT');
  await safeAdd('users','is_verified','TINYINT(1) DEFAULT 0');
  await safeAdd('users','verified_at','TIMESTAMP NULL');

  await pool.query(`CREATE TABLE IF NOT EXISTS jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_email VARCHAR(255) NOT NULL,
    company_name VARCHAR(255), title VARCHAR(255) NOT NULL,
    type VARCHAR(50) DEFAULT 'Full Time', location VARCHAR(255),
    description TEXT, skills TEXT, sal_min VARCHAR(50), sal_max VARCHAR(50),
    openings INT DEFAULT 1, experience VARCHAR(100), industry VARCHAR(100),
    deadline DATE, is_active TINYINT(1) DEFAULT 1,
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_email) REFERENCES users(email) ON DELETE CASCADE
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL, student_email VARCHAR(255) NOT NULL,
    student_name VARCHAR(255), cover_letter TEXT, resume_data LONGTEXT,
    status VARCHAR(50) DEFAULT 'Applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (student_email) REFERENCES users(email) ON DELETE CASCADE,
    UNIQUE KEY uq_apply (job_id, student_email)
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS interviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT NOT NULL,
    student_email VARCHAR(255) NOT NULL,
    company_email VARCHAR(255) NOT NULL,
    job_title VARCHAR(255),
    company_name VARCHAR(255),
    interview_date VARCHAR(100),
    interview_time VARCHAR(50),
    interview_type VARCHAR(100),
    duration VARCHAR(50),
    meeting_link TEXT,
    notes TEXT,
    is_read TINYINT DEFAULT 0,
    scheduled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
  )`);

  console.log('Database ready');
}

// ─── AUTH ────────────────────────────────────────────────────────────────────

app.post('/api/register', async (req, res) => {
  const { email, password, role, name, phone, birth_date, age, gender, qualification,
    company_name, contact_person, website, company_location } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be 6+ characters' });

  // Prevent anyone from self-registering as admin
  const safeRole = ['student', 'company'].includes(role) ? role : 'student';

  try {
    const [ex] = await pool.query('SELECT email FROM users WHERE email=?', [email]);
    if (ex.length) return res.status(409).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO users (email,name,password_hash,role,phone,birth_date,age,gender,qualification,company_name,contact_person,website,company_location) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [email,name||null,hash,safeRole,phone||null,birth_date||null,age||null,gender||null,qualification||null,company_name||null,contact_person||null,website||null,company_location||null]
    );
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    const user = rows[0]; delete user.password_hash;
    if (user.skills) try { user.skills=JSON.parse(user.skills); } catch(e){user.skills=[];}
    res.json({ token: createToken(email, user.role), user });
  } catch(err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    if (!await bcrypt.compare(password, user.password_hash)) return res.status(401).json({ error: 'Invalid credentials' });
    delete user.password_hash;
    if (user.skills) try { user.skills=JSON.parse(user.skills); } catch(e){user.skills=[];}
    res.json({ token: createToken(email, user.role), user });
  } catch(err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/logout', (req, res) => {
  const t = (req.headers['authorization']||'').replace('Bearer ','').trim();
  sessions.delete(t);
  res.json({ success: true });
});

app.get('/api/profile', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [req.session.email]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const user = rows[0]; delete user.password_hash;
  if (user.skills) try { user.skills=JSON.parse(user.skills); } catch(e){user.skills=[];}
  res.json({ user });
});

app.put('/api/profile', auth, async (req, res) => {
  const u = req.body, email = req.session.email;
  try {
    if (req.session.role === 'student') {
      const skills = Array.isArray(u.skills) ? JSON.stringify(u.skills) : (u.skills||null);
      await pool.query(`UPDATE users SET name=?,phone=?,birth_date=?,age=?,gender=?,qualification=?,skills=?,about=?,city=?,linkedin=?,github=?,pic=? WHERE email=?`,
        [u.name||null,u.phone||null,u.birth_date||null,u.age||null,u.gender||null,u.qualification||null,skills,u.about||null,u.city||null,u.linkedin||null,u.github||null,u.pic||null,email]);
    } else {
      await pool.query(`UPDATE users SET company_name=?,contact_person=?,website=?,company_location=?,company_about=?,pic=? WHERE email=?`,
        [u.company_name||null,u.contact_person||null,u.website||null,u.company_location||null,u.company_about||null,u.pic||null,email]);
    }
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    const user = rows[0]; delete user.password_hash;
    if (user.skills) try { user.skills=JSON.parse(user.skills); } catch(e){user.skills=[];}
    res.json({ user });
  } catch(err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/change-password', auth, async (req, res) => {
  const { current_password, new_password } = req.body || {};
  if (!current_password || !new_password) return res.status(400).json({ error: 'Missing fields' });
  if (new_password.length < 6) return res.status(400).json({ error: 'Min 6 characters' });
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE email=?', [req.session.email]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  if (!await bcrypt.compare(current_password, rows[0].password_hash)) return res.status(401).json({ error: 'Wrong current password' });
  await pool.query('UPDATE users SET password_hash=? WHERE email=?', [await bcrypt.hash(new_password,10), req.session.email]);
  res.json({ success: true });
});

// ─── JOBS ────────────────────────────────────────────────────────────────────

app.get('/api/jobs', async (req, res) => {
  try {
    const { type, location, search, limit=50, offset=0 } = req.query;
    let sql = `SELECT j.*,u.is_verified,u.pic as company_pic FROM jobs j LEFT JOIN users u ON j.company_email=u.email WHERE j.is_active=1`;
    const p = [];
    if (type)     { sql+=' AND j.type=?'; p.push(type); }
    if (location) { sql+=' AND j.location LIKE ?'; p.push('%'+location+'%'); }
    if (search)   { sql+=' AND (j.title LIKE ? OR j.company_name LIKE ? OR j.description LIKE ?)'; p.push('%'+search+'%','%'+search+'%','%'+search+'%'); }
    sql+=' ORDER BY j.posted_at DESC LIMIT ? OFFSET ?';
    p.push(parseInt(limit),parseInt(offset));
    const [rows] = await pool.query(sql, p);
    rows.forEach(j=>{ if(j.skills) try{j.skills=JSON.parse(j.skills);}catch(e){j.skills=[];} });
    res.json({ jobs: rows });
  } catch(err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/jobs/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT j.*,u.is_verified,u.company_about,u.website,u.pic as company_pic FROM jobs j LEFT JOIN users u ON j.company_email=u.email WHERE j.id=?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    const job = rows[0];
    if (job.skills) try{job.skills=JSON.parse(job.skills);}catch(e){job.skills=[];}
    res.json({ job });
  } catch(err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/jobs', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const { title, type, location, description, skills, sal_min, sal_max, openings, experience, industry, deadline } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  try {
    const [uR] = await pool.query('SELECT company_name FROM users WHERE email=?', [req.session.email]);
    const [result] = await pool.query(
      `INSERT INTO jobs (company_email,company_name,title,type,location,description,skills,sal_min,sal_max,openings,experience,industry,deadline) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [req.session.email, uR[0]?.company_name||'', title, type||'Full Time', location||null, description||null,
       Array.isArray(skills)?JSON.stringify(skills):(skills||'[]'), sal_min||null, sal_max||null, openings||1, experience||null, industry||null, deadline||null]
    );
    const [rows] = await pool.query('SELECT * FROM jobs WHERE id=?', [result.insertId]);
    const job = rows[0]; if(job.skills) try{job.skills=JSON.parse(job.skills);}catch(e){job.skills=[];}
    res.json({ job });
  } catch(err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/jobs/:id', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  try {
    const [rows] = await pool.query('SELECT company_email FROM jobs WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    if (rows[0].company_email !== req.session.email) return res.status(403).json({ error: 'Forbidden' });
    const { title, type, location, description, skills, sal_min, sal_max, openings, experience, industry, deadline, is_active } = req.body;
    await pool.query(`UPDATE jobs SET title=?,type=?,location=?,description=?,skills=?,sal_min=?,sal_max=?,openings=?,experience=?,industry=?,deadline=?,is_active=? WHERE id=?`,
      [title,type,location||null,description||null,Array.isArray(skills)?JSON.stringify(skills):(skills||'[]'),sal_min||null,sal_max||null,openings||1,experience||null,industry||null,deadline||null,is_active===false?0:1,req.params.id]);
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/jobs/:id', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const [rows] = await pool.query('SELECT company_email FROM jobs WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  if (rows[0].company_email !== req.session.email) return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM jobs WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

app.get('/api/my-jobs', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const [rows] = await pool.query(
    `SELECT j.*,COUNT(a.id) as applicant_count FROM jobs j LEFT JOIN applications a ON j.id=a.job_id WHERE j.company_email=? GROUP BY j.id ORDER BY j.posted_at DESC`,
    [req.session.email]
  );
  rows.forEach(j=>{ if(j.skills) try{j.skills=JSON.parse(j.skills);}catch(e){j.skills=[];} });
  res.json({ jobs: rows });
});

// ─── APPLICATIONS ─────────────────────────────────────────────────────────────

app.post('/api/jobs/:id/apply', auth, async (req, res) => {
  if (req.session.role !== 'student') return res.status(403).json({ error: 'Students only' });
  const [jobRows] = await pool.query('SELECT * FROM jobs WHERE id=? AND is_active=1', [req.params.id]);
  if (!jobRows.length) return res.status(404).json({ error: 'Job not found or closed' });
  const [uR] = await pool.query('SELECT name FROM users WHERE email=?', [req.session.email]);
  try {
    await pool.query(`INSERT INTO applications (job_id,student_email,student_name,cover_letter,resume_data) VALUES (?,?,?,?,?)`,
      [req.params.id, req.session.email, uR[0]?.name||'', req.body.cover_letter||null, req.body.resume_data||null]);
    res.json({ success: true });
  } catch(e) {
    if (e.code==='ER_DUP_ENTRY') return res.status(409).json({ error: 'Already applied' });
    throw e;
  }
});

app.get('/api/my-applications', auth, async (req, res) => {
  if (req.session.role !== 'student') return res.status(403).json({ error: 'Forbidden' });
  const [rows] = await pool.query(
    `SELECT a.*,j.title,j.company_name,j.type,j.location,j.sal_min,j.sal_max FROM applications a JOIN jobs j ON a.job_id=j.id WHERE a.student_email=? ORDER BY a.applied_at DESC`,
    [req.session.email]
  );
  res.json({ applications: rows });
});

app.delete('/api/applications/:id', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT student_email FROM applications WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  if (rows[0].student_email !== req.session.email) return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM applications WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

app.get('/api/jobs/:id/applicants', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const [jR] = await pool.query('SELECT company_email FROM jobs WHERE id=?', [req.params.id]);
  if (!jR.length) return res.status(404).json({ error: 'Not found' });
  if (jR[0].company_email !== req.session.email) return res.status(403).json({ error: 'Forbidden' });
  const [rows] = await pool.query(
    `SELECT a.*,u.phone,u.qualification,u.skills,u.about,u.city,u.linkedin,u.github,u.pic FROM applications a JOIN users u ON a.student_email=u.email WHERE a.job_id=? ORDER BY a.applied_at DESC`,
    [req.params.id]
  );
  rows.forEach(r=>{ if(r.skills) try{r.skills=JSON.parse(r.skills);}catch(e){r.skills=[];} });
  res.json({ applicants: rows });
});

app.put('/api/applications/:id/status', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const { status } = req.body;
  if (!['Applied','Reviewed','Shortlisted','Rejected','Hired'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  await pool.query('UPDATE applications SET status=? WHERE id=?', [status, req.params.id]);
  res.json({ success: true });
});

app.get('/api/my-applicants', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Forbidden' });
  const [rows] = await pool.query(
    `SELECT a.*,j.title as job_title,j.type as job_type,u.phone,u.qualification,u.skills,u.about,u.city,u.pic FROM applications a JOIN jobs j ON a.job_id=j.id JOIN users u ON a.student_email=u.email WHERE j.company_email=? ORDER BY a.applied_at DESC`,
    [req.session.email]
  );
  rows.forEach(r=>{ if(r.skills) try{r.skills=JSON.parse(r.skills);}catch(e){r.skills=[];} });
  res.json({ applicants: rows });
});

// ─── PUBLIC COMPANY ENDPOINTS ────────────────────────────────────────────────

app.get('/api/verified-companies', async (req, res) => {
  const [rows] = await pool.query(`SELECT email,name,company_name,company_location,website,verified_at FROM users WHERE role='company' AND is_verified=1 ORDER BY verified_at DESC`);
  res.json({ verified: rows });
});

// NOTE: returns the same response whether email exists or not to prevent user enumeration
app.get('/api/is-verified/:email', async (req, res) => {
  const [rows] = await pool.query('SELECT is_verified,verified_at FROM users WHERE email=? AND role="company"', [req.params.email]);
  if (!rows.length) return res.json({ verified: false, verified_at: null });
  res.json({ verified: rows[0].is_verified===1, verified_at: rows[0].verified_at });
});

// ─── ADMIN (all routes protected by adminAuth) ────────────────────────────────

app.get('/api/admin/users', adminAuth, async (req, res) => {
  const [rows] = await pool.query(`SELECT email,name,role,phone,age,gender,qualification,company_name,contact_person,website,company_location,is_verified,verified_at,created_at FROM users ORDER BY created_at DESC`);
  res.json({ users: rows });
});

app.delete('/api/admin/users/:email', adminAuth, async (req, res) => {
  const [r] = await pool.query('DELETE FROM users WHERE email=?', [req.params.email]);
  if (!r.affectedRows) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
});

app.post('/api/admin/verify-company', adminAuth, async (req, res) => {
  await pool.query('UPDATE users SET is_verified=1,verified_at=NOW() WHERE email=? AND role="company"', [req.body.email]);
  res.json({ success: true });
});

app.post('/api/admin/unverify-company', adminAuth, async (req, res) => {
  await pool.query('UPDATE users SET is_verified=0,verified_at=NULL WHERE email=?', [req.body.email]);
  res.json({ success: true });
});

app.get('/api/admin/jobs', adminAuth, async (req, res) => {
  try {
    const { type } = req.query;
    let sql = `SELECT j.*, u.company_name as company_display FROM jobs j LEFT JOIN users u ON j.company_email = u.email`;
    const p = [];
    if (type) { sql += ' WHERE j.type=?'; p.push(type); }
    sql += ' ORDER BY j.posted_at DESC';
    const [rows] = await pool.query(sql, p);
    rows.forEach(j => { if (j.skills) try { j.skills = JSON.parse(j.skills); } catch(e) { j.skills = []; } });
    res.json({ jobs: rows });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/admin/jobs/:id', adminAuth, async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await pool.query('DELETE FROM applications');
      await pool.query('DELETE FROM jobs');
    } else {
      await pool.query('DELETE FROM applications WHERE job_id=?', [req.params.id]);
      await pool.query('DELETE FROM jobs WHERE id=?', [req.params.id]);
    }
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/applications', adminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `SELECT a.*, j.title, j.company_name,
                      u.name as student_display, u.name as student_name
               FROM applications a
               JOIN jobs j ON a.job_id = j.id
               JOIN users u ON a.student_email = u.email`;
    const p = [];
    if (status && status !== 'all') { sql += ' WHERE a.status=?'; p.push(status); }
    sql += ' ORDER BY a.applied_at DESC';
    const [rows] = await pool.query(sql, p);
    res.json({ applications: rows });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/admin/applications/:id', adminAuth, async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await pool.query('DELETE FROM applications');
    } else {
      await pool.query('DELETE FROM applications WHERE id=?', [req.params.id]);
    }
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/stats', adminAuth, async (req, res) => {
  const [[{students}]]    = await pool.query(`SELECT COUNT(*) as students FROM users WHERE role='student'`);
  const [[{companies}]]   = await pool.query(`SELECT COUNT(*) as companies FROM users WHERE role='company'`);
  const [[{jobs}]]        = await pool.query(`SELECT COUNT(*) as jobs FROM jobs WHERE is_active=1`);
  const [[{applications}]]= await pool.query(`SELECT COUNT(*) as applications FROM applications`);
  res.json({ students, companies, jobs, applications });
});

// ─── INTERVIEWS ───────────────────────────────────────────────────────────────

app.post('/api/interviews', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Companies only' });
  const { application_id, student_email, job_title, interview_date, interview_time,
          interview_type, duration, meeting_link, notes } = req.body || {};
  if (!application_id || !student_email) return res.status(400).json({ error: 'Missing fields' });
  const [cR] = await pool.query('SELECT company_name FROM users WHERE email=?', [req.session.email]);
  const company_name = cR[0]?.company_name || req.session.email;
  await pool.query(
    `INSERT INTO interviews (application_id,student_email,company_email,job_title,company_name,
      interview_date,interview_time,interview_type,duration,meeting_link,notes)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [application_id, student_email, req.session.email, job_title||'', company_name,
     interview_date||'', interview_time||'', interview_type||'', duration||'', meeting_link||'', notes||'']
  );
  res.json({ success: true, message: 'Interview scheduled and student notified' });
});

app.get('/api/my-interviews', auth, async (req, res) => {
  if (req.session.role !== 'student') return res.status(403).json({ error: 'Students only' });
  const [rows] = await pool.query(
    `SELECT * FROM interviews WHERE student_email=? ORDER BY scheduled_at DESC`,
    [req.session.email]
  );
  res.json({ interviews: rows });
});

app.put('/api/interviews/:id/read', auth, async (req, res) => {
  if (req.session.role !== 'student') return res.status(403).json({ error: 'Students only' });
  await pool.query('UPDATE interviews SET is_read=1 WHERE id=? AND student_email=?',
    [req.params.id, req.session.email]);
  res.json({ success: true });
});

app.put('/api/interviews/read-all', auth, async (req, res) => {
  if (req.session.role !== 'student') return res.status(403).json({ error: 'Students only' });
  await pool.query('UPDATE interviews SET is_read=1 WHERE student_email=?', [req.session.email]);
  res.json({ success: true });
});

app.get('/api/company-interviews', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Companies only' });
  const [rows] = await pool.query(
    `SELECT i.*, u.name as student_name FROM interviews i
     LEFT JOIN users u ON i.student_email = u.email
     WHERE i.company_email = ?
     ORDER BY i.scheduled_at DESC`,
    [req.session.email]
  );
  res.json({ interviews: rows });
});

app.delete('/api/interviews/:id', auth, async (req, res) => {
  if (req.session.role !== 'company') return res.status(403).json({ error: 'Companies only' });
  const [rows] = await pool.query('SELECT company_email FROM interviews WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  if (rows[0].company_email !== req.session.email) return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM interviews WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

app.listen(PORT, async () => { await initDb(); console.log(`Server running at http://localhost:${PORT}`); });