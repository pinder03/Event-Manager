# Simplify Event Management System - Web Application

A comprehensive web-based event management system built with **React** (frontend), **Node.js/Express** (backend), and **MySQL** (database). This is a web version of the Simplify Event Management System, converted from the original Android/Firebase version.

## 🎯 Features

- **User Authentication**: Register, login, and manage user profiles
- **Event Management**: Create, view, update, and delete events
- **Event Registration**: Users can register for events
- **Participant Management**: Track and manage event participants
- **Leaderboard**: View rankings for events
- **Search Functionality**: Search for users and events
- **Responsive Design**: Modern UI built with Material-UI
- **Real-time Updates**: Dynamic data fetching and updates

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI library
- **Material-UI (MUI)** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Toastify** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation

### Database
- **MySQL** - Relational database management system

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
3. **npm** or **yarn** - Comes with Node.js

## 🚀 Installation & Setup

### Step 1: Clone/Download the Project

Navigate to the project directory:
```bash
cd simplify-web
```

### Step 2: Set Up MySQL Database

1. **Start MySQL Server**
   - On Windows: Start MySQL service from Services
   - On Linux/Mac: `sudo systemctl start mysql` or `brew services start mysql`

2. **Create Database**
   ```bash
   mysql -u root -p
   ```
   
   Then run:
   ```sql
   source database/schema.sql
   source database/seed.sql
   ```
   
   Or manually:
   ```sql
   CREATE DATABASE simplify_event_db;
   USE simplify_event_db;
   source database/schema.sql;
   source database/seed.sql;
   ```

### Step 3: Set Up Backend

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `env.example` to `.env`:
     ```bash
     cp env.example .env
     ```
   - Edit `.env` file with your MySQL credentials:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=simplify_event_db
     DB_PORT=3306
     
     JWT_SECRET=your_super_secret_jwt_key_change_this
     JWT_EXPIRE=7d
     
     PORT=5000
     NODE_ENV=development
     
     FRONTEND_URL=http://localhost:3000
     ```

4. **Start the backend server**
   ```bash
   npm start
   # Or for development with auto-reload:
   npm run dev
   ```
   
   The backend will run on `http://localhost:5000`

### Step 4: Set Up Frontend

1. **Open a new terminal and navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file** (optional, defaults are set)
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the frontend development server**
   ```bash
   npm start
   ```
   
   The frontend will run on `http://localhost:3000`

## 📱 Usage

1. **Access the Application**
   - Open your browser and go to `http://localhost:3000`

2. **Register a New Account**
   - Click "Register" in the navigation bar
   - Fill in your details and create an account

3. **Login**
   - Use your credentials to login

4. **Create Events**
   - Click "Create Event" (requires organizer/admin role)
   - Fill in event details and submit

5. **Browse and Register for Events**
   - View all events on the Events page
   - Click on an event to see details
   - Register for events you're interested in

6. **Manage Your Profile**
   - Click on your profile icon → Profile
   - Update your information

7. **View Leaderboard**
   - Navigate to Leaderboard to see rankings

## 📁 Project Structure

```
simplify-web/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection configuration
│   ├── middleware/
│   │   └── auth.js              # Authentication middleware
│   ├── routes/
│   │   ├── auth.js             # Authentication routes
│   │   ├── events.js          # Event management routes
│   │   ├── participants.js    # Participant routes
│   │   ├── leaderboard.js     # Leaderboard routes
│   │   └── users.js           # User management routes
│   ├── server.js               # Main server file
│   ├── package.json
│   └── env.example            # Environment variables template
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── PrivateRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js  # Authentication context
│   │   ├── hooks/
│   │   │   └── useAuth.js     # Authentication hook
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Events.js
│   │   │   ├── EventDetails.js
│   │   │   ├── CreateEvent.js
│   │   │   ├── MyRegistrations.js
│   │   │   ├── Leaderboard.js
│   │   │   ├── Profile.js
│   │   │   └── Search.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── database/
│   ├── schema.sql              # Database schema
│   └── seed.sql               # Sample data
└── README.md
```

## 🗄️ Database Schema

### Tables

1. **users** - User accounts and profiles
2. **events** - Event information
3. **participants** - Event registrations
4. **leaderboard** - Rankings and scores
5. **event_likes** - Event likes/favorites
6. **user_sessions** - JWT token management

See `database/schema.sql` for complete schema details.

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:
- Tokens are stored in localStorage
- Tokens expire after 7 days (configurable)
- Protected routes require valid authentication

## 🎨 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Events
- `GET /api/events` - Get all events (with pagination)
- `GET /api/events/:eventId` - Get event details
- `POST /api/events` - Create event (auth required)
- `PUT /api/events/:eventId` - Update event (auth required)
- `DELETE /api/events/:eventId` - Delete event (auth required)
- `POST /api/events/:eventId/like` - Like/unlike event (auth required)

### Participants
- `POST /api/participants/register` - Register for event
- `GET /api/participants/my-registrations` - Get user's registrations
- `GET /api/participants/event/:eventId` - Get event participants
- `PUT /api/participants/:participantId` - Update participant
- `DELETE /api/participants/:participantId` - Cancel registration

### Leaderboard
- `GET /api/leaderboard/event/:eventId` - Get event leaderboard
- `GET /api/leaderboard/global` - Get global leaderboard

### Users
- `GET /api/users/:userId` - Get user profile
- `GET /api/users/search` - Search users
- `PUT /api/users/profile` - Update profile (auth required)
- `PUT /api/users/change-password` - Change password (auth required)

## 🐛 Troubleshooting

### Backend Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env`
   - Ensure database exists: `mysql -u root -p` then `SHOW DATABASES;`

2. **Port Already in Use**
   - Change `PORT` in `.env` file
   - Or kill the process using port 5000

3. **Module Not Found**
   - Run `npm install` in backend directory

### Frontend Issues

1. **Cannot Connect to API**
   - Verify backend is running on port 5000
   - Check `REACT_APP_API_URL` in frontend `.env`

2. **CORS Errors**
   - Ensure `FRONTEND_URL` in backend `.env` matches frontend URL

### Database Issues

1. **Table Already Exists**
   - Drop database: `DROP DATABASE simplify_event_db;`
   - Recreate using `schema.sql`

2. **Foreign Key Errors**
   - Ensure tables are created in correct order
   - Check `schema.sql` for dependencies

## 🔒 Security Notes

- Change `JWT_SECRET` in production
- Use strong passwords for MySQL
- Enable HTTPS in production
- Validate all user inputs
- Use environment variables for sensitive data

## 📝 Default Test Accounts

After running `seed.sql`, you can use:
- Email: `admin@simplify.com` / Password: `password123`
- Email: `organizer@simplify.com` / Password: `password123`
- Email: `user@simplify.com` / Password: `password123`

**Note**: In production, change these default passwords!

## 🚀 Production Deployment

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set Environment Variables**
   - Set `NODE_ENV=production`
   - Use production database credentials
   - Set secure `JWT_SECRET`

3. **Use Process Manager**
   - PM2: `pm2 start backend/server.js`
   - Or use Docker, Heroku, AWS, etc.

## 📄 License

MIT License - Same as the original Simplify project

## 🤝 Contributing

This is a conversion project. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check MySQL and Node.js logs

---

**Built with ❤️ - Web version of Simplify Event Management System**

