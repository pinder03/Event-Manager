-- Update existing events with venue and time information
USE simplify_event_db;

-- Sample venues for the college
-- Main Auditorium, Seminar Hall, Sports Complex, Library Hall, Conference Room, Open Ground

-- Update existing events with sample venue and time data
UPDATE events SET 
    venue = CASE 
        WHEN event_id LIKE '%hackathon%' OR event_id LIKE '%tech%' THEN 'Main Auditorium'
        WHEN event_id LIKE '%cultural%' OR event_id LIKE '%fest%' THEN 'Open Ground'
        WHEN event_id LIKE '%workshop%' OR event_id LIKE '%bootcamp%' THEN 'Seminar Hall'
        WHEN event_id LIKE '%pitch%' OR event_id LIKE '%startup%' THEN 'Conference Room'
        ELSE 'Main Auditorium'
    END,
    event_date = DATE_ADD(CURDATE(), INTERVAL FLOOR(RAND() * 30) DAY),
    start_time = CASE 
        WHEN FLOOR(RAND() * 2) = 0 THEN '10:00:00'
        ELSE '14:00:00'
    END,
    end_time = CASE 
        WHEN start_time = '10:00:00' THEN '12:00:00'
        ELSE '16:00:00'
    END
WHERE venue IS NULL OR venue = '';

-- Verify updates
SELECT event_id, event_name, venue, event_date, start_time, end_time 
FROM events 
ORDER BY event_date, start_time;

