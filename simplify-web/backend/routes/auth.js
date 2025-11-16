const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Register new user
router.post('/register', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { email, password, name, branch, college_name } = req.body;

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT user_id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'User with this email already exists' 
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);
        const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Insert new user
        await pool.execute(
            `INSERT INTO users (user_id, email, name, password_hash, branch, college_name) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, email, name, passwordHash, branch || null, college_name || null]
        );

        // Generate JWT token
        const token = jwt.sign(
            { userId, email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        // Store session
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await pool.execute(
            'INSERT INTO user_sessions (session_id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
            [`session_${Date.now()}`, userId, token, expiresAt]
        );

        // Get user data
        const [users] = await pool.execute(
            'SELECT user_id, email, name, role, profile_picture, organizer, branch, college_name FROM users WHERE user_id = ?',
            [userId]
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: users[0]
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration' 
        });
    }
});

// Login user
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { email, password } = req.body;

        // Find user
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.user_id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        // Store session
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await pool.execute(
            'INSERT INTO user_sessions (session_id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
            [`session_${Date.now()}`, user.user_id, token, expiresAt]
        );

        // Return user data (without password)
        const { password_hash, ...userData } = user;

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                user_id: userData.user_id,
                email: userData.email,
                name: userData.name,
                role: userData.role,
                profile_picture: userData.profile_picture,
                organizer: userData.organizer,
                branch: userData.branch,
                college_name: userData.college_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
    try {
        res.json({
            success: true,
            user: req.user
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Logout user
router.post('/logout', authenticate, async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;
        
        // Delete session
        await pool.execute(
            'DELETE FROM user_sessions WHERE token = ?',
            [token]
        );

        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during logout' 
        });
    }
});

module.exports = router;

