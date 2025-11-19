const express = require('express');
const pool = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get notifications for logged-in user
router.get('/', authenticate, async (req, res) => {
    try {
        const [notifications] = await pool.execute(
            `SELECT notification_id, title, message, category, is_read, created_at
             FROM notifications
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT 100`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            notifications
        });
    } catch (error) {
        console.error('Notifications fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load notifications'
        });
    }
});

// Mark a single notification as read
router.put('/:notificationId/read', authenticate, async (req, res) => {
    try {
        const { notificationId } = req.params;
        const [result] = await pool.execute(
            `UPDATE notifications
             SET is_read = 1
             WHERE notification_id = ? AND user_id = ?`,
            [notificationId, req.user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        res.json({
            success: true,
            message: 'Notification marked as read'
        });
    } catch (error) {
        console.error('Notification update error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update notification'
        });
    }
});

// Mark all notifications as read
router.put('/mark-all/read', authenticate, async (req, res) => {
    try {
        await pool.execute(
            `UPDATE notifications
             SET is_read = 1
             WHERE user_id = ?`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    } catch (error) {
        console.error('Mark all notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notifications'
        });
    }
});

module.exports = router;

