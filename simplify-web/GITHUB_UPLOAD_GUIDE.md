# How to Upload Project to GitHub

## 📋 Prerequisites

1. **Git installed** on your computer
   - Check: Open PowerShell and run `git --version`
   - If not installed: Download from [git-scm.com](https://git-scm.com/downloads)

2. **GitHub account**
   - Create account at [github.com](https://github.com) if you don't have one

---

## 🚀 Step-by-Step Instructions

### Step 1: Create GitHub Repository

1. **Go to GitHub.com** and login
2. **Click the "+" icon** (top right) → **"New repository"**
3. **Fill in repository details:**
   - **Repository name**: `simplify-event-management-web` (or any name you like)
   - **Description**: "Web-based Event Management System with MySQL and Clash Detection"
   - **Visibility**: Choose **Public** or **Private**
   - **DO NOT** check "Initialize with README" (we already have files)
4. **Click "Create repository"**

### Step 2: Initialize Git in Your Project

Open PowerShell in your project directory:

```powershell
cd "C:\Users\kaurt\OneDrive\Desktop\Simplify-Event-Management-System-main"
```

**Initialize Git:**
```powershell
git init
```

### Step 3: Create/Check .gitignore File

Make sure you have a `.gitignore` file in the root directory. It should exclude:
- `node_modules/`
- `.env` files
- Build files
- Database files with sensitive data

The file `simplify-web/.gitignore` already exists, but we need one in the root too.

### Step 4: Add All Files to Git

```powershell
git add .
```

This adds all files to staging area.

### Step 5: Create Initial Commit

```powershell
git commit -m "Initial commit: Simplify Event Management System - Web Application with MySQL and Clash Detection"
```

### Step 6: Connect to GitHub Repository

**Copy the repository URL** from GitHub (it will look like):
```
https://github.com/your-username/simplify-event-management-web.git
```

**Add remote:**
```powershell
git remote add origin https://github.com/your-username/simplify-event-management-web.git
```

**Replace `your-username` with your actual GitHub username!**

### Step 7: Push to GitHub

```powershell
git branch -M main
git push -u origin main
```

You'll be prompted for your GitHub username and password (or use a Personal Access Token).

---

## 🔐 Authentication Options

### Option 1: Personal Access Token (Recommended)

1. **GitHub** → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
2. **Generate new token** → Select scopes: `repo` (full control)
3. **Copy the token** (you won't see it again!)
4. Use the token as password when pushing

### Option 2: GitHub CLI

```powershell
# Install GitHub CLI
winget install GitHub.cli

# Login
gh auth login

# Then push normally
git push -u origin main
```

---

## 📝 Complete Command Sequence

Here's the complete sequence of commands:

```powershell
# Navigate to project
cd "C:\Users\kaurt\OneDrive\Desktop\Simplify-Event-Management-System-main"

# Initialize git
git init

# Add all files
git add .

# Create commit
git commit -m "Initial commit: Simplify Event Management System - Web Application"

# Add remote (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## ⚠️ Important: Files to Exclude

Make sure these files are NOT uploaded (they should be in .gitignore):

- `backend/.env` - Contains database passwords
- `node_modules/` - Dependencies (can be reinstalled)
- `frontend/node_modules/` - Dependencies
- `*.log` - Log files
- Database backup files

---

## 🔄 Future Updates

After initial upload, to update GitHub:

```powershell
git add .
git commit -m "Description of changes"
git push
```

---

## 📋 Quick Checklist

- [ ] Git installed (`git --version`)
- [ ] GitHub account created
- [ ] GitHub repository created
- [ ] `.gitignore` file exists
- [ ] Git initialized (`git init`)
- [ ] Files added (`git add .`)
- [ ] Initial commit created
- [ ] Remote added
- [ ] Pushed to GitHub

---

## 🐛 Troubleshooting

### "Repository not found"
- Check repository URL is correct
- Verify you have access to the repository
- Check your GitHub username is correct

### "Authentication failed"
- Use Personal Access Token instead of password
- Or use GitHub CLI: `gh auth login`

### "Large file" errors
- Make sure `node_modules` is in `.gitignore`
- Don't commit database files or large binaries

### "Nothing to commit"
- Files might already be committed
- Check: `git status`

---

## 📚 Additional Resources

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [GitHub Desktop](https://desktop.github.com/) - GUI alternative

---

**Once uploaded, your code will be available at:**
`https://github.com/your-username/your-repo-name`

Good luck! 🚀

