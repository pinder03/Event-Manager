-- Complete update script for venue system
-- Run this to update your existing database

USE simplify_event_db;

-- Step 1: Add venue and time fields to events table
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS venue VARCHAR(255) AFTER event_type,
ADD COLUMN IF NOT EXISTS event_date DATE AFTER venue,
ADD COLUMN IF NOT EXISTS start_time TIME AFTER event_date,
ADD COLUMN IF NOT EXISTS end_time TIME AFTER start_time;

-- Step 2: Create index for clash detection
CREATE INDEX IF NOT EXISTS idx_venue_date_time ON events(venue, event_date, start_time, end_time);

-- Step 3: Update existing events with sample venue and time data
UPDATE events SET 
    venue = CASE 
        WHEN event_id LIKE '%hackathon%' OR event_id LIKE '%tech%' OR event_id LIKE '%Tech%' THEN 'Main Auditorium'
        WHEN event_id LIKE '%cultural%' OR event_id LIKE '%fest%' OR event_id LIKE '%Cultural%' THEN 'Open Ground'
        WHEN event_id LIKE '%workshop%' OR event_id LIKE '%bootcamp%' OR event_id LIKE '%Workshop%' OR event_id LIKE '%AI%' THEN 'Seminar Hall'
        WHEN event_id LIKE '%pitch%' OR event_id LIKE '%startup%' OR event_id LIKE '%Pitch%' THEN 'Conference Room'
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

-- Step 4: Verify updates
SELECT event_id, event_name, venue, event_date, start_time, end_time 
FROM events 
ORDER BY event_date, start_time;

