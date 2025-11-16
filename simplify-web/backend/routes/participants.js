const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Register for an event
router.post('/register', authenticate, [
    body('event_id').notEmpty(),
    body('branch').trim().notEmpty(),
    body('college_name').trim().notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { event_id, branch, college_name } = req.body;
        const userId = req.user.user_id;

        // Check if event exists
        const [events] = await pool.execute(
            'SELECT * FROM events WHERE event_id = ?',
            [event_id]
        );

        if (events.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }

        const event = events[0];

        // Check if already registered
        const [existingParticipants] = await pool.execute(
            'SELECT * FROM participants WHERE user_id = ? AND event_id = ?',
            [userId, event_id]
        );

        if (existingParticipants.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'You are already registered for this event' 
            });
        }

        // Create participant record
        const participantId = `participant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        await pool.execute(
            `INSERT INTO participants (participant_id, user_id, event_id, event_name, name, email, branch, college_name, 
                                      profile_picture, organizer, whatsapp_group, registration_date, payment_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?)`,
            [
                participantId,
                userId,
                event_id,
                event.event_name,
                req.user.name,
                req.user.email,
                branch,
                college_name,
                req.user.profile_picture || null,
                event.organizer,
                event.whatsapp_group || null,
                event.payment_amount > 0 ? 'pending' : 'free'
            ]
        );

        const [newParticipant] = await pool.execute(
            'SELECT * FROM participants WHERE participant_id = ?',
            [participantId]
        );

        res.status(201).json({
            success: true,
            message: 'Successfully registered for the event',
            participant: newParticipant[0]
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration' 
        });
    }
});

// Get user's registrations
router.get('/my-registrations', authenticate, async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [participants] = await pool.execute(
            `SELECT p.*, e.banner_url, e.long_description, e.event_type
             FROM participants p
             JOIN events e ON p.event_id = e.event_id
             WHERE p.user_id = ?
             ORDER BY p.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            participants
        });
    } catch (error) {
        console.error('Get registrations error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching registrations' 
        });
    }
});

// Get participants for an event (organizer/admin only)
router.get('/event/:eventId', authenticate, async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.user_id;

        // Check if user is organizer or admin
        const [events] = await pool.execute(
            'SELECT * FROM events WHERE event_id = ?',
            [eventId]
        );

        if (events.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }

        const event = events[0];
        const isAuthorized = req.user.role === 'admin' || 
                            event.posted_by === userId || 
                            event.organizer === req.user.organizer;

        if (!isAuthorized) {
            return res.status(403).json({ 
                success: false, 
                message: 'You do not have permission to view participants' 
            });
        }

        const [participants] = await pool.execute(
            `SELECT p.*, u.profile_picture, u.name as user_name
             FROM participants p
             JOIN users u ON p.user_id = u.user_id
             WHERE p.event_id = ?
             ORDER BY p.created_at DESC`,
            [eventId]
        );

        res.json({
            success: true,
            participants
        });
    } catch (error) {
        console.error('Get participants error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching participants' 
        });
    }
});

// Update participant (rank, certificate, etc.)
router.put('/:participantId', authenticate, [
    body('rank').optional().isInt({ min: 0 }),
    body('payment_status').optional().isIn(['pending', 'completed', 'free'])
], async (req, res) => {
    try {
        const { participantId } = req.params;
        const { rank, certificate_url, proof_url, payment_status, payment_id } = req.body;

        // Check if participant exists
        const [participants] = await pool.execute(
            'SELECT * FROM participants WHERE participant_id = ?',
            [participantId]
        );

        if (participants.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Participant not found' 
            });
        }

        // Check authorization
        const [events] = await pool.execute(
            'SELECT * FROM events WHERE event_id = ?',
            [participants[0].event_id]
        );

        const isAuthorized = req.user.role === 'admin' || 
                            events[0].posted_by === req.user.user_id ||
                            (req.user.user_id === participants[0].user_id && !rank); // Users can update their own data except rank

        if (!isAuthorized) {
            return res.status(403).json({ 
                success: false, 
                message: 'You do not have permission to update this participant' 
            });
        }

        const updateFields = [];
        const updateValues = [];

        if (rank !== undefined) {
            updateFields.push('`rank` = ?');
            updateValues.push(rank);
        }
        if (certificate_url !== undefined) {
            updateFields.push('certificate_url = ?');
            updateValues.push(certificate_url);
        }
        if (proof_url !== undefined) {
            updateFields.push('proof_url = ?');
            updateValues.push(proof_url);
        }
        if (payment_status !== undefined) {
            updateFields.push('payment_status = ?');
            updateValues.push(payment_status);
        }
        if (payment_id !== undefined) {
            updateFields.push('payment_id = ?');
            updateValues.push(payment_id);
        }

        if (updateFields.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No fields to update' 
            });
        }

        updateFields.push('updated_at = NOW()');
        updateValues.push(participantId);

        await pool.execute(
            `UPDATE participants SET ${updateFields.join(', ')} WHERE participant_id = ?`,
            updateValues
        );

        // Update leaderboard if rank is set
        if (rank !== undefined && rank > 0) {
            await pool.execute(
                `INSERT INTO leaderboard (participant_id, user_id, event_id, event_name, name, email, \`rank\`, profile_picture, college_name, branch)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE \`rank\` = ?, updated_at = NOW()`,
                [
                    participantId,
                    participants[0].user_id,
                    participants[0].event_id,
                    participants[0].event_name,
                    participants[0].name,
                    participants[0].email,
                    rank,
                    participants[0].profile_picture,
                    participants[0].college_name,
                    participants[0].branch,
                    rank
                ]
            );
        }

        const [updatedParticipant] = await pool.execute(
            'SELECT * FROM participants WHERE participant_id = ?',
            [participantId]
        );

        res.json({
            success: true,
            message: 'Participant updated successfully',
            participant: updatedParticipant[0]
        });
    } catch (error) {
        console.error('Update participant error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error updating participant' 
        });
    }
});

// Cancel registration
router.delete('/:participantId', authenticate, async (req, res) => {
    try {
        const { participantId } = req.params;
        const userId = req.user.user_id;

        // Check if participant exists
        const [participants] = await pool.execute(
            'SELECT * FROM participants WHERE participant_id = ?',
            [participantId]
        );

        if (participants.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Participant not found' 
            });
        }

        // Check if user owns this registration or is admin
        if (participants[0].user_id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'You do not have permission to cancel this registration' 
            });
        }

        await pool.execute('DELETE FROM participants WHERE participant_id = ?', [participantId]);

        res.json({
            success: true,
            message: 'Registration cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error cancelling registration' 
        });
    }
});

module.exports = router;

