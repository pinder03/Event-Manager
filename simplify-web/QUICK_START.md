# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites Check
- ✅ Node.js installed? Run: `node --version`
- ✅ MySQL installed? Run: `mysql --version`
- ✅ MySQL server running?

### Step 1: Database Setup (2 minutes)

```bash
# Login to MySQL
mysql -u root -p

# Create database and tables
CREATE DATABASE simplify_event_db;
USE simplify_event_db;
SOURCE database/schema.sql;
SOURCE database/seed.sql;
EXIT;
```

### Step 2: Backend Setup (1 minute)

```bash
cd backend
npm install
cp env.example .env
# Edit .env with your MySQL password
npm start
```

**Backend runs on:** http://localhost:5000

### Step 3: Frontend Setup (1 minute)

```bash
# Open new terminal
cd frontend
npm install
npm start
```

**Frontend runs on:** http://localhost:3000

### Step 4: Access Application

1. Open browser: http://localhost:3000
2. Register a new account or use test account:
   - Email: `admin@simplify.com`
   - Password: `password123`

### 🎉 Done! You're ready to use Simplify!

## Common Commands

```bash
# Backend
cd backend
npm start          # Start server
npm run dev        # Start with auto-reload

# Frontend
cd frontend
npm start          # Start dev server
npm run build      # Build for production
```

## Troubleshooting

**Backend won't start?**
- Check MySQL is running
- Verify `.env` file has correct database credentials
- Check port 5000 is not in use

**Frontend won't start?**
- Check Node.js version (need v14+)
- Delete `node_modules` and run `npm install` again
- Check port 3000 is not in use

**Database connection error?**
- Verify MySQL server is running
- Check username/password in `.env`
- Ensure database `simplify_event_db` exists

## Need Help?

See the full [README.md](README.md) for detailed documentation.

