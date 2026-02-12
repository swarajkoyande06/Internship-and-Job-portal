# Internship Portal - Server

Simple Node/Express API to accept registrations and store users in MySQL.

Quick start

1. Copy environment variables:

```
cp .env.example .env
# Edit .env to set DB credentials
```

2. Install dependencies and start:

```bash
cd server
npm install
npm start
```

3. Optionally run the SQL in `db.sql` via MySQL Workbench or let the server create the database/table automatically.

Notes
- Change `DB_USER` and `DB_PASS` in `.env` to match your MySQL Workbench user.
- For production, secure the API (HTTPS, CORS origins, rate limiting, email verification).
