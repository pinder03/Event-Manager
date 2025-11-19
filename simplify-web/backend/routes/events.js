const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { recommendTimeSlot } = require('../services/recommendationService');
const router = express.Router();

const createNotificationsForEventUpdate = async (eventId, title, message) => {
    const [participants] = await pool.execute(
        'SELECT user_id FROM participants WHERE event_id = ?',
        [eventId]
    );

    if (participants.length === 0) {
        return 0;
    }

    const notificationsData = participants.map((participant) => ([
        `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        participant.user_id,
        eventId,
        'event_update',
        title,
        message
    ]));

    const placeholders = notificationsData.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
    const flatValues = notificationsData.flat();

    await pool.query(
        `INSERT INTO notifications (notification_id, user_id, event_id, category, title, message)
         VALUES ${placeholders}`,
        flatValues
    );

    return notificationsData.length;
};

// Test route to check if events endpoint works
router.get('/test', async (req, res) => {
    try {
        const [events] = await pool.execute('SELECT COUNT(*) as total FROM events');
        res.json({ 
            success: true, 
            message: 'Events endpoint is working',
            eventCount: events[0].total
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message,
            error: error.stack
        });
    }
});

// Get all events (with pagination)
router.get('/', async (req, res) => {
    try {
        console.log('📥 GET /api/events - Request received');
        console.log('Query params:', req.query);
        
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const orderBy = req.query.orderBy || 'created_at';
        const order = req.query.order || 'DESC';

        console.log('📊 Getting event count...');
        // Get total count
        const [countResult] = await pool.execute('SELECT COUNT(*) as total FROM events');
        const total = countResult[0].total;
        console.log(`✅ Event count: ${total}`);

        // Get events with counts (using subqueries to avoid GROUP BY issues)
        const allowedOrderBy = ['created_at', 'event_name', 'updated_at'].includes(orderBy) ? orderBy : 'created_at';
        const allowedOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';
        
        // Build query safely - map column names
        let orderColumn;
        if (allowedOrderBy === 'created_at') {
            orderColumn = 'created_at';
        } else if (allowedOrderBy === 'event_name') {
            orderColumn = 'event_name';
        } else if (allowedOrderBy === 'updated_at') {
            orderColumn = 'updated_at';
        } else {
            orderColumn = 'created_at';
        }
        
        console.log('📊 Executing events query...');
        console.log(`Query: ORDER BY ${orderColumn} ${allowedOrder}, LIMIT ${limit}, OFFSET ${offset}`);
        
        // Use query instead of execute to avoid prepared statement issues with ORDER BY
        // Sanitize limit and offset to prevent SQL injection
        const safeLimit = parseInt(limit) || 10;
        const safeOffset = parseInt(offset) || 0;
        
        const [events] = await pool.query(
            `SELECT e.*,
                    COALESCE((SELECT COUNT(*) FROM event_likes WHERE event_id = e.event_id), 0) as like_count,
                    COALESCE((SELECT COUNT(*) FROM participants WHERE event_id = e.event_id), 0) as participant_count
             FROM events e
             ORDER BY e.${orderColumn} ${allowedOrder}
             LIMIT ${safeLimit} OFFSET ${safeOffset}`
        );

        console.log(`✅ Query successful! Found ${events.length} events`);
        console.log('📤 Sending response...');

        res.json({
            success: true,
            events,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get events error:', error);
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            sqlState: error.sqlState,
            sqlMessage: error.sqlMessage,
            stack: error.stack
        });
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching events',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Get single event by ID
router.get('/:eventId', async (req, res) => {
    try {
        const { eventId } = req.params;

        const [events] = await pool.execute(
            `SELECT e.*,
                    COALESCE((SELECT COUNT(*) FROM event_likes WHERE event_id = e.event_id), 0) as like_count,
                    COALESCE((SELECT COUNT(*) FROM participants WHERE event_id = e.event_id), 0) as participant_count
             FROM events e
             WHERE e.event_id = ?`,
            [eventId]
        );

        if (events.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }

        // Check if user liked this event
        let isLiked = false;
        if (req.user) {
            const [likes] = await pool.execute(
                'SELECT * FROM event_likes WHERE event_id = ? AND user_id = ?',
                [eventId, req.user.user_id]
            );
            isLiked = likes.length > 0;
        }

        res.json({
            success: true,
            event: {
                ...events[0],
                isLiked
            }
        });
    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error fetching event' 
        });
    }
});

// Create new event (requires organizer role)
router.post('/', authenticate, authorize('organizer', 'admin'), [
    body('event_name').trim().notEmpty(),
    body('long_description').trim().notEmpty(),
    body('organizer').trim().notEmpty(),
    body('venue').trim().notEmpty(),
    body('event_date').isISO8601().toDate(),
    body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    body('end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const {
            event_name,
            banner_url,
            long_description,
            organizer,
            whatsapp_group,
            payment_amount,
            event_type,
            venue,
            event_date,
            start_time,
            end_time
        } = req.body;

        // Clash Detection: Check if venue is already booked at the same time
        // Two time ranges overlap if: start1 < end2 AND end1 > start2
        const [clashingEvents] = await pool.execute(
            `SELECT event_id, event_name, start_time, end_time 
             FROM events 
             WHERE venue = ? 
             AND event_date = ? 
             AND start_time < ? 
             AND end_time > ?`,
            [venue, event_date, end_time, start_time]
        );

        if (clashingEvents.length > 0) {
            const clashInfo = clashingEvents.map(e => ({
                event_name: e.event_name,
                time: `${e.start_time} - ${e.end_time}`
            }));
            
            return res.status(409).json({ 
                success: false, 
                message: 'Venue clash detected! Another event is already scheduled at this venue and time.',
                clash: true,
                clashingEvents: clashInfo,
                details: `The venue "${venue}" is already booked on ${event_date} during ${start_time} - ${end_time}. Please choose a different venue or time.`
            });
        }

        const eventId = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        await pool.execute(
            `INSERT INTO events (event_id, event_name, banner_url, long_description, posted_by, posted_by_email, organizer, whatsapp_group, payment_amount, event_type, role, venue, event_date, start_time, end_time)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                eventId,
                event_name,
                banner_url || null,
                long_description,
                req.user.user_id,
                req.user.email,
                organizer,
                whatsapp_group || null,
                payment_amount || 0,
                event_type || 'general',
                req.user.role,
                venue,
                event_date,
                start_time,
                end_time
            ]
        );

        const [newEvent] = await pool.execute(
            'SELECT * FROM events WHERE event_id = ?',
            [eventId]
        );

        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event: newEvent[0]
        });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error creating event' 
        });
    }
});

// Update event
router.put('/:eventId', authenticate, authorize('admin', 'organizer'), async (req, res) => {
    try {
        const { eventId } = req.params;
        const {
            event_name,
            banner_url,
            long_description,
            organizer,
            whatsapp_group,
            payment_amount,
            event_type,
            venue,
            event_date,
            start_time,
            end_time
        } = req.body;

        // Check if event exists and user has permission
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

        // Check if user is the creator or admin
        if (events[0].posted_by !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'You do not have permission to update this event' 
            });
        }

        // Check for venue clash if venue or time is being updated
        if (venue || event_date || start_time || end_time) {
            const checkVenue = venue || events[0].venue;
            const checkDate = event_date || events[0].event_date;
            const checkStart = start_time || events[0].start_time;
            const checkEnd = end_time || events[0].end_time;

            const [clashingEvents] = await pool.execute(
                `SELECT event_id, event_name, start_time, end_time 
                 FROM events 
                 WHERE venue = ? 
                 AND event_date = ? 
                 AND event_id != ?
                 AND start_time < ? 
                 AND end_time > ?`,
                [checkVenue, checkDate, eventId, checkEnd, checkStart]
            );

            if (clashingEvents.length > 0) {
                return res.status(409).json({ 
                    success: false, 
                    message: 'Venue clash detected! Another event is already scheduled at this venue and time.',
                    clash: true,
                    clashingEvents: clashingEvents.map(e => ({
                        event_name: e.event_name,
                        time: `${e.start_time} - ${e.end_time}`
                    }))
                });
            }
        }

        const updatedFields = {
            event_name: event_name || events[0].event_name,
            banner_url: banner_url !== undefined ? banner_url : events[0].banner_url,
            long_description: long_description || events[0].long_description,
            organizer: organizer || events[0].organizer,
            whatsapp_group: whatsapp_group !== undefined ? whatsapp_group : events[0].whatsapp_group,
            payment_amount: payment_amount !== undefined ? payment_amount : events[0].payment_amount,
            event_type: event_type || events[0].event_type,
            venue: venue !== undefined ? venue : events[0].venue,
            event_date: event_date !== undefined ? event_date : events[0].event_date,
            start_time: start_time !== undefined ? start_time : events[0].start_time,
            end_time: end_time !== undefined ? end_time : events[0].end_time
        };

        await pool.execute(
            `UPDATE events 
             SET event_name = ?, banner_url = ?, long_description = ?, organizer = ?, 
                 whatsapp_group = ?, payment_amount = ?, event_type = ?, 
                 venue = ?, event_date = ?, start_time = ?, end_time = ?, updated_at = NOW()
             WHERE event_id = ?`,
            [
                updatedFields.event_name,
                updatedFields.banner_url,
                updatedFields.long_description,
                updatedFields.organizer,
                updatedFields.whatsapp_group,
                updatedFields.payment_amount,
                updatedFields.event_type,
                updatedFields.venue,
                updatedFields.event_date,
                updatedFields.start_time,
                updatedFields.end_time,
                eventId
            ]
        );

        const [updatedEvent] = await pool.execute(
            'SELECT * FROM events WHERE event_id = ?',
            [eventId]
        );

        const changedKeys = [];
        Object.keys(updatedFields).forEach((key) => {
            if (updatedFields[key]?.toString() !== String(events[0][key] || '')) {
                changedKeys.push(key.replace('_', ' '));
            }
        });

        let notificationsSent = 0;
        if (changedKeys.length > 0) {
            const title = `Event updated: ${updatedFields.event_name}`;
            const message = `Organizer updated the ${changedKeys.join(', ')}. Please review the latest schedule.`;
            notificationsSent = await createNotificationsForEventUpdate(eventId, title, message);
        }

        res.json({
            success: true,
            message: 'Event updated successfully',
            event: updatedEvent[0],
            notifications_sent: notificationsSent
        });
    } catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error updating event' 
        });
    }
});

// Delete event
router.delete('/:eventId', authenticate, authorize('admin', 'organizer'), async (req, res) => {
    try {
        const { eventId } = req.params;

        // Check if event exists and user has permission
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

        // Check if user is the creator or admin
        if (events[0].posted_by !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'You do not have permission to delete this event' 
            });
        }

        await pool.execute('DELETE FROM events WHERE event_id = ?', [eventId]);

        res.json({
            success: true,
            message: 'Event deleted successfully'
        });
    } catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error deleting event' 
        });
    }
});

// Like/Unlike event
router.post('/:eventId/like', authenticate, async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.user_id;

        // Check if already liked
        const [existingLikes] = await pool.execute(
            'SELECT * FROM event_likes WHERE event_id = ? AND user_id = ?',
            [eventId, userId]
        );

        if (existingLikes.length > 0) {
            // Unlike
            await pool.execute(
                'DELETE FROM event_likes WHERE event_id = ? AND user_id = ?',
                [eventId, userId]
            );
            res.json({
                success: true,
                message: 'Event unliked',
                liked: false
            });
        } else {
            // Like
            await pool.execute(
                'INSERT INTO event_likes (event_id, user_id) VALUES (?, ?)',
                [eventId, userId]
            );
            res.json({
                success: true,
                message: 'Event liked',
                liked: true
            });
        }
    } catch (error) {
        console.error('Like event error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// AI-powered recommendation for ideal event slot
router.post('/recommend-slot', authenticate, authorize('organizer', 'admin'), [
    body('department').trim().notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { department, preferred_date } = req.body;
        const recommendation = await recommendTimeSlot({
            department,
            preferredDate: preferred_date
        });

        res.json({
            success: true,
            recommendation
        });
    } catch (error) {
        console.error('Recommendation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate recommendation'
        });
    }
});

module.exports = router;

