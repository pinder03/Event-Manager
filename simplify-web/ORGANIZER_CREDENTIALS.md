# Default Organizer Account Credentials

## 🔑 Organizer Login Credentials

To create events, you must login with the organizer account:

**Email:** `organizer@simplify.com`  
**Password:** `organizer123`

---

## 📋 How to Create Events

1. **Login** with the organizer account:
   - Email: `organizer@simplify.com`
   - Password: `organizer123`

2. **Click "Create Event"** in the navigation bar

3. **Fill in event details:**
   - Event Name (required)
   - Description (required)
   - Organizer (required)
   - Event Type (select from dropdown)
   - Banner URL (optional)
   - Payment Amount (optional, default: 0)

4. **Click "Create Event"**

---

## ⚠️ Important Notes

- **Only users with `organizer` or `admin` role can create events**
- Regular users can view events, register for events, and manage their profiles
- Regular users **cannot** create new events

---

## 🔐 Other Test Accounts

### Admin Account
- **Email:** `admin@simplify.com`
- **Password:** `password123`
- **Role:** Admin (can also create events)

### Regular User Account
- **Email:** `user@simplify.com`
- **Password:** `password123`
- **Role:** User (cannot create events)

---

## 🔄 Creating New Organizer Accounts

If you need to create additional organizer accounts, you can:

1. **Update existing user role** (requires admin access)
2. **Run the create-organizer script:**
   ```powershell
   cd simplify-web\backend
   node create-organizer.js
   ```

---

## 💡 For Development

To make any user an organizer, you can update their role in the database:

```sql
UPDATE users SET role = 'organizer' WHERE email = 'your_email@example.com';
```

Or use the admin account to manage user roles through the application (if that feature is implemented).

