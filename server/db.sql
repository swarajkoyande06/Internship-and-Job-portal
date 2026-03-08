
USE internship_portal;

CREATE TABLE users (
  email            VARCHAR(255) NOT NULL PRIMARY KEY,
  name             VARCHAR(255),
  password_hash    VARCHAR(255) NOT NULL,
  role             VARCHAR(32)  DEFAULT 'student',
  phone            VARCHAR(50),
  birth_date       DATE,
  age              INT,
  gender           VARCHAR(32),
  qualification    VARCHAR(255),
  skills           TEXT,
  about            TEXT,
  city             VARCHAR(255),
  linkedin         VARCHAR(500),
  github           VARCHAR(500),
  pic              LONGTEXT,
  company_name     VARCHAR(255),
  contact_person   VARCHAR(255),
  website          VARCHAR(255),
  company_location VARCHAR(255),
  company_about    TEXT,
  is_verified      TINYINT(1)   DEFAULT 0,
  verified_at      TIMESTAMP    NULL DEFAULT NULL,
  created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── Jobs ──────────────────────────────────────────────────────
CREATE TABLE jobs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  company_email VARCHAR(255) NOT NULL,
  company_name  VARCHAR(255),
  title         VARCHAR(255) NOT NULL,
  type          VARCHAR(50)  DEFAULT 'Full Time',
  location      VARCHAR(255),
  description   TEXT,
  skills        TEXT,
  sal_min       VARCHAR(50),
  sal_max       VARCHAR(50),
  openings      INT          DEFAULT 1,
  experience    VARCHAR(100),
  industry      VARCHAR(100),
  deadline      DATE,
  is_active     TINYINT(1)   DEFAULT 1,
  posted_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_email) REFERENCES users(email) ON DELETE CASCADE
);

-- ── Applications ──────────────────────────────────────────────
CREATE TABLE applications (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  job_id        INT          NOT NULL,
  student_email VARCHAR(255) NOT NULL,
  student_name  VARCHAR(255),
  cover_letter  TEXT,
  resume_data   LONGTEXT,
  status        VARCHAR(50)  DEFAULT 'Applied',
  applied_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id)        REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (student_email) REFERENCES users(email) ON DELETE CASCADE,
  UNIQUE KEY uq_apply (job_id, student_email)
);

-- ── Done ──────────────────────────────────────────────────────
SELECT 'All tables created successfully!' AS status;
DESCRIBE users;