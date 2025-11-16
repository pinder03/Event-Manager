# MySQL Setup Guide - Solutions for "mysql command not found"

## ✅ Good News: MySQL is Installed!

Your MySQL service (MySQL80) is running. We just need to access it properly.

---

## Solution 1: Use Full Path to MySQL (Easiest)

### Find MySQL Installation Path

Try these common locations:

```powershell
# Check common MySQL paths
Test-Path "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
Test-Path "C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe"
```

### Use Full Path

Once you find it, use the full path:

```powershell
# Example (adjust path if different):
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

---

## Solution 2: Add MySQL to PATH (Permanent Fix)

### Step 1: Find MySQL Bin Directory

1. Open File Explorer
2. Navigate to: `C:\Program Files\MySQL\`
3. Look for folder like: `MySQL Server 8.0\bin`
4. Copy the full path (e.g., `C:\Program Files\MySQL\MySQL Server 8.0\bin`)

### Step 2: Add to System PATH

**Method A: Using PowerShell (Run as Administrator)**

```powershell
# Run PowerShell as Administrator, then:
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin"
$currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
[Environment]::SetEnvironmentVariable("Path", "$currentPath;$mysqlPath", "Machine")
```

**Method B: Using GUI (Easier)**

1. Press `Win + R`, type `sysdm.cpl`, press Enter
2. Click **"Advanced"** tab
3. Click **"Environment Variables"**
4. Under **"System variables"**, find and select **"Path"**, click **"Edit"**
5. Click **"New"** and add: `C:\Program Files\MySQL\MySQL Server 8.0\bin`
6. Click **"OK"** on all windows
7. **Close and reopen PowerShell** for changes to take effect

### Step 3: Verify

Close and reopen PowerShell, then test:

```powershell
mysql --version
```

---

## Solution 3: Use MySQL Workbench (GUI - Recommended for Beginners)

### Step 1: Download MySQL Workbench (if not installed)

- Download from: https://dev.mysql.com/downloads/workbench/
- Or it might already be installed with MySQL

### Step 2: Open MySQL Workbench

1. Search for "MySQL Workbench" in Start menu
2. Open it
3. Click on your local connection (usually "Local instance MySQL80")
4. Enter your root password

### Step 3: Create Database

1. In MySQL Workbench, click on **"File"** → **"Open SQL Script"**
2. Navigate to: `simplify-web\database\schema.sql`
3. Click **"Open"**
4. Click the **Execute** button (⚡ lightning bolt icon) or press `Ctrl+Shift+Enter`
5. Repeat for `seed.sql`

**Or manually run SQL:**

1. Click on **"File"** → **"New Query Tab"**
2. Copy and paste the contents of `schema.sql`
3. Execute (⚡ button)
4. Repeat for `seed.sql`

---

## Solution 4: Use MySQL Command Line Client (Windows Start Menu)

### Step 1: Find MySQL Command Line Client

1. Press `Win` key
2. Type "MySQL Command Line Client"
3. Click on it

### Step 2: Enter Password

- It will prompt for password
- Enter your MySQL root password

### Step 3: Run SQL Commands

```sql
CREATE DATABASE IF NOT EXISTS simplify_event_db;
USE simplify_event_db;
```

Then you need to load the SQL files. Since you're in MySQL, you can:

**Option A: Copy-paste SQL content**
1. Open `simplify-web\database\schema.sql` in Notepad
2. Copy all content
3. Paste into MySQL Command Line Client
4. Press Enter
5. Repeat for `seed.sql`

**Option B: Use SOURCE command with full path**
```sql
SOURCE C:/Users/kaurt/OneDrive/Desktop/Simplify-Event-Management-System-main/simplify-web/database/schema.sql;
SOURCE C:/Users/kaurt/OneDrive/Desktop/Simplify-Event-Management-System-main/simplify-web/database/seed.sql;
```

---

## Solution 5: Use PowerShell Script (Automated)

Create a file `setup-database.ps1` in the `simplify-web` folder:

```powershell
# setup-database.ps1
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

if (Test-Path $mysqlPath) {
    Write-Host "Found MySQL at: $mysqlPath"
    Write-Host "Enter MySQL root password when prompted:"
    
    $schemaPath = Resolve-Path "database\schema.sql"
    $seedPath = Resolve-Path "database\seed.sql"
    
    & $mysqlPath -u root -p -e "CREATE DATABASE IF NOT EXISTS simplify_event_db;"
    & $mysqlPath -u root -p simplify_event_db -e "SOURCE $schemaPath;"
    & $mysqlPath -u root -p simplify_event_db -e "SOURCE $seedPath;"
    
    Write-Host "Database setup complete!"
} else {
    Write-Host "MySQL not found at expected path. Please update mysqlPath in this script."
}
```

Then run:
```powershell
cd simplify-web
.\setup-database.ps1
```

---

## Quick Test: Verify MySQL is Working

After using any solution above, verify the database was created:

**Using MySQL Workbench:**
- Look in the left sidebar under "Schemas"
- You should see `simplify_event_db`

**Using Command Line:**
```sql
SHOW DATABASES;
USE simplify_event_db;
SHOW TABLES;
```

You should see tables like: `users`, `events`, `participants`, etc.

---

## Recommended Approach

**For beginners:** Use **MySQL Workbench** (Solution 3) - it's visual and easier.

**For developers:** Add MySQL to PATH (Solution 2) - it's permanent and convenient.

---

## Still Having Issues?

1. **Check MySQL Installation:**
   ```powershell
   Get-Service -Name "*mysql*"
   ```

2. **Find MySQL Installation:**
   - Check: `C:\Program Files\MySQL\`
   - Check: `C:\Program Files (x86)\MySQL\`
   - Check: `C:\ProgramData\MySQL\`

3. **Alternative: Install XAMPP**
   - XAMPP includes MySQL with proper PATH setup
   - Download: https://www.apachefriends.org/

4. **Use Docker (Advanced):**
   ```powershell
   docker run --name mysql-simplify -e MYSQL_ROOT_PASSWORD=yourpassword -d -p 3306:3306 mysql:8.0
   ```

---

## Next Steps

Once database is set up, continue with:
1. Backend setup (configure `.env` file)
2. Frontend setup
3. Run the application

See [RUN_PROJECT.md](RUN_PROJECT.md) for complete setup instructions.

