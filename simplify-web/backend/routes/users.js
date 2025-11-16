const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Get user profile
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const [users] = await pool.execute(
            `SELECT user_id, email, name, role, profile_picture, organizer, branch, college_name, whatsapp_group, created_at
             FROM users WHERE user_id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            user: users[0]
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching user' 
        });
    }
});

// Search users
router.get('/search', async (req, res) => {
    try {
        const searchTerm = req.query.q || '';
        const limit = parseInt(req.query.limit) || 20;

        if (!searchTerm) {
            return res.status(400).json({ 
                success: false, 
                message: 'Search term is required' 
            });
        }

        const [users] = await pool.execute(
            `SELECT user_id, email, name, role, profile_picture, organizer, branch, college_name
             FROM users
             WHERE name LIKE ? OR email LIKE ? OR organizer LIKE ?
             LIMIT ?`,
            [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, limit]
        );

        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error searching users' 
        });
    }
});

// Update user profile
router.put('/profile', authenticate, [
    body('name').optional().trim().notEmpty(),
    body('branch').optional().trim(),
    body('college_name').optional().trim(),
    body('organizer').optional().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { name, branch, college_name, organizer, profile_picture, whatsapp_group } = req.body;
        const userId = req.user.user_id;

        const updateFields = [];
        const updateValues = [];

        if (name !== undefined) {
            updateFields.push('name = ?');
            updateValues.push(name);
        }
        if (branch !== undefined) {
            updateFields.push('branch = ?');
            updateValues.push(branch);
        }
        if (college_name !== undefined) {
            updateFields.push('college_name = ?');
            updateValues.push(college_name);
        }
        if (organizer !== undefined) {
            updateFields.push('organizer = ?');
            updateValues.push(organizer);
        }
        if (profile_picture !== undefined) {
            updateFields.push('profile_picture = ?');
            updateValues.push(profile_picture);
        }
        if (whatsapp_group !== undefined) {
            updateFields.push('whatsapp_group = ?');
            updateValues.push(whatsapp_group);
        }

        if (updateFields.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No fields to update' 
            });
        }

        updateFields.push('updated_at = NOW()');
        updateValues.push(userId);

        await pool.execute(
            `UPDATE users SET ${updateFields.join(', ')} WHERE user_id = ?`,
            updateValues
        );

        const [updatedUser] = await pool.execute(
            `SELECT user_id, email, name, role, profile_picture, organizer, branch, college_name, whatsapp_group
             FROM users WHERE user_id = ?`,
            [userId]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser[0]
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error updating profile' 
        });
    }
});

// Change password
router.put('/change-password', authenticate, [
    body('current_password').notEmpty(),
    body('new_password').isLength({ min: 6 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { current_password, new_password } = req.body;
        const userId = req.user.user_id;

        // Get current password hash
        const [users] = await pool.execute(
            'SELECT password_hash FROM users WHERE user_id = ?',
            [userId]
        );

        // Verify current password
        const isValidPassword = await bcrypt.compare(current_password, users[0].password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ 
                success: false, 
                message: 'Current password is incorrect' 
            });
        }

        // Hash new password
        const newPasswordHash = await bcrypt.hash(new_password, 10);

        // Update password
        await pool.execute(
            'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE user_id = ?',
            [newPasswordHash, userId]
        );

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error changing password' 
        });
    }
});

module.exports = router;

