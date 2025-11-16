const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get leaderboard for an event
router.get('/event/:eventId', async (req, res) => {
    try {
        const { eventId } = req.params;
        const limit = parseInt(req.query.limit) || 100;

        const [leaderboard] = await pool.execute(
            `SELECT l.*, u.profile_picture, u.name as user_name
             FROM leaderboard l
             JOIN users u ON l.user_id = u.user_id
             WHERE l.event_id = ?
             ORDER BY l.\`rank\` ASC, l.created_at ASC
             LIMIT ?`,
            [eventId, limit]
        );

        res.json({
            success: true,
            leaderboard
        });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching leaderboard' 
        });
    }
});

// Get global leaderboard (all events)
router.get('/global', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;

        const [leaderboard] = await pool.execute(
            `SELECT l.*, u.profile_picture, u.name as user_name, e.event_name, e.banner_url
             FROM leaderboard l
             JOIN users u ON l.user_id = u.user_id
             JOIN events e ON l.event_id = e.event_id
             ORDER BY l.\`rank\` ASC, l.created_at ASC
             LIMIT ?`,
            [limit]
        );

        res.json({
            success: true,
            leaderboard
        });
    } catch (error) {
        console.error('Get global leaderboard error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching leaderboard' 
        });
    }
});

module.exports = router;

