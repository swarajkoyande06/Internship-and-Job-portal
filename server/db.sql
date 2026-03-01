CREATE DATABASE IF NOT EXISTS internship_portal;
USE internship_portal;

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
  is_verified TINYINT(1) DEFAULT 0,
  verified_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);