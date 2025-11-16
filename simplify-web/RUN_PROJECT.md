# Step-by-Step Guide to Run the Project

## 📋 Prerequisites Check

Before starting, verify you have these installed:

1. **Node.js** (v14 or higher)
   - Check: Open PowerShell and run `node --version`
   - If not installed: Download from [nodejs.org](https://nodejs.org/)

2. **MySQL** (v8.0 or higher)
   - Check: Open PowerShell and run `mysql --version`
   - If not installed: Download from [mysql.com](https://dev.mysql.com/downloads/)

3. **npm** (comes with Node.js)
   - Check: Run `npm --version`

---

## 🗄️ Step 1: Set Up MySQL Database

### 1.1 Start MySQL Server

**On Windows:**
- Press `Win + R`, type `services.msc`, press Enter
- Find "MySQL" service
- Right-click → Start (if not running)

**Or use Command Prompt:**
```cmd
net start MySQL
```

### 1.2 Create Database and Tables

1. **Open MySQL Command Line Client** or PowerShell
2. **Login to MySQL:**
   ```bash
   mysql -u root -p
   ```
   Enter your MySQL root password when prompted

3. **Navigate to the project directory in a new terminal:**
   ```powershell
   cd "C:\Users\kaurt\OneDrive\Desktop\Simplify-Event-Management-System-main\simplify-web"
   ```

4. **In MySQL, run these commands:**
   ```sql
   CREATE DATABASE IF NOT EXISTS simplify_event_db;
   USE simplify_event_db;
   SOURCE database/schema.sql;
   SOURCE database/seed.sql;
   EXIT;
   ```

   **Note:** If the SOURCE command doesn't work, you can copy the SQL files' contents and paste them directly into MySQL.

**Alternative Method (Using Full Path):**
```sql
CREATE DATABASE IF NOT EXISTS simplify_event_db;
USE simplify_event_db;
SOURCE C:/Users/kaurt/OneDrive/Desktop/Simplify-Event-Management-System-main/simplify-web/database/schema.sql;
SOURCE C:/Users/kaurt/OneDrive/Desktop/Simplify-Event-Management-System-main/simplify-web/database/seed.sql;
EXIT;
```

**Or manually copy-paste SQL:**
1. Open `database/schema.sql` in a text editor
2. Copy all contents
3. Paste into MySQL command line
4. Repeat for `database/seed.sql`

---

## 🔧 Step 2: Set Up Backend (Node.js API)

### 2.1 Navigate to Backend Directory

Open PowerShell and navigate to the backend folder:
```powershell
cd "C:\Users\kaurt\OneDrive\Desktop\Simplify-Event-Management-System-main\simplify-web\backend"
```

### 2.2 Install Dependencies

```powershell
npm install
```

This will install all required packages. Wait for it to complete (may take 2-3 minutes).

### 2.3 Configure Environment Variables

1. **Copy the example environment file:**
   ```powershell
   Copy-Item env.example .env
   ```

2. **Open `.env` file in a text editor** (Notepad, VS Code, etc.)

3. **Update with your MySQL credentials:**
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=simplify_event_db
   DB_PORT=3306
   
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRE=7d
   
   PORT=5000
   NODE_ENV=development
   
   FRONTEND_URL=http://localhost:3000
   ```

   **Important:** Replace `your_mysql_password_here` with your actual MySQL root password!

### 2.4 Start Backend Server

```powershell
npm start
```

**Or for development with auto-reload:**
```powershell
npm run dev
```

**✅ Success:** You should see:
```
🚀 Server is running on port 5000
📡 API endpoint: http://localhost:5000/api
🌍 Environment: development
✅ MySQL Database connected successfully
```

**Keep this terminal window open!** The backend must be running.

---

## 🎨 Step 3: Set Up Frontend (React App)

### 3.1 Open a NEW Terminal Window

**Important:** Keep the backend terminal running, open a NEW PowerShell window.

### 3.2 Navigate to Frontend Directory

```powershell
cd "C:\Users\kaurt\OneDrive\Desktop\Simplify-Event-Management-System-main\simplify-web\frontend"
```

### 3.3 Install Dependencies

```powershell
npm install
```

Wait for installation to complete (may take 3-5 minutes).

### 3.4 Start Frontend Development Server

```powershell
npm start
```

**✅ Success:** Your browser should automatically open to `http://localhost:3000`

If it doesn't open automatically, manually go to: **http://localhost:3000**

---

## 🌐 Step 4: Access the Application

1. **Open your web browser**
2. **Navigate to:** `http://localhost:3000`
3. **You should see the Simplify Event Management System homepage**

### 4.1 Test Accounts (Optional)

You can use these pre-created test accounts (from seed.sql):

- **Admin Account:**
  - Email: `admin@simplify.com`
  - Password: `password123`

- **Organizer Account:**
  - Email: `organizer@simplify.com`
  - Password: `password123`

- **Regular User:**
  - Email: `user@simplify.com`
  - Password: `password123`

### 4.2 Or Create Your Own Account

1. Click **"Register"** in the navigation bar
2. Fill in your details
3. Click **"Register"**
4. You'll be automatically logged in

---

## ✅ Verification Checklist

Make sure everything is working:

- [ ] MySQL server is running
- [ ] Database `simplify_event_db` exists and has tables
- [ ] Backend server is running on port 5000
- [ ] Frontend is running on port 3000
- [ ] Browser shows the application homepage
- [ ] You can register/login successfully

---

## 🛠️ Common Issues & Solutions

### Issue 1: "Cannot connect to MySQL"

**Solution:**
- Verify MySQL service is running
- Check username/password in `.env` file
- Ensure database `simplify_event_db` exists
- Try: `mysql -u root -p` to test connection

### Issue 2: "Port 5000 already in use"

**Solution:**
- Close other applications using port 5000
- Or change PORT in `.env` file to another number (e.g., 5001)
- Update FRONTEND_URL accordingly

### Issue 3: "Port 3000 already in use"

**Solution:**
- Close other React apps
- Or run: `set PORT=3001` then `npm start`

### Issue 4: "Module not found" errors

**Solution:**
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

### Issue 5: Database tables not created

**Solution:**
- Verify you're in the correct directory when running SOURCE command
- Use full path: `SOURCE C:/full/path/to/schema.sql;`
- Or manually copy-paste SQL content into MySQL

### Issue 6: "Access denied for user"

**Solution:**
- Check MySQL username and password in `.env`
- Verify MySQL user has proper permissions
- Try creating a new MySQL user:
  ```sql
  CREATE USER 'simplify_user'@'localhost' IDENTIFIED BY 'your_password';
  GRANT ALL PRIVILEGES ON simplify_event_db.* TO 'simplify_user'@'localhost';
  FLUSH PRIVILEGES;
  ```
  Then update `.env` with new credentials

---

## 📝 Quick Command Reference

### Start Everything (in order):

**Terminal 1 - Backend:**
```powershell
cd simplify-web\backend
npm start
```

**Terminal 2 - Frontend:**
```powershell
cd simplify-web\frontend
npm start
```

### Stop Servers:
- Press `Ctrl + C` in each terminal window

### Restart After Changes:
- Backend: Stop (Ctrl+C) and run `npm start` again
- Frontend: Usually auto-reloads, or stop and restart

---

## 🎯 Next Steps

Once everything is running:

1. **Explore the Application:**
   - Browse events
   - Create an event (if you're an organizer/admin)
   - Register for events
   - View your profile

2. **Check API:**
   - Backend API: http://localhost:5000/api/health
   - Should return: `{"success":true,"message":"Simplify Event Management API is running"}`

3. **View Database:**
   ```sql
   mysql -u root -p
   USE simplify_event_db;
   SHOW TABLES;
   SELECT * FROM users;
   ```

---

## 📞 Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Review [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for architecture details
- Verify all prerequisites are installed correctly
- Check that MySQL and Node.js are in your system PATH

---

**🎉 You're all set! Enjoy using Simplify Event Management System!**

