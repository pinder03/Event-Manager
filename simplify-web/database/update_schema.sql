-- Update schema for single college with venues and time slots
-- Add venue and time fields to events table

USE simplify_event_db;

-- Add venue and time fields to events table
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS venue VARCHAR(255) AFTER event_type,
ADD COLUMN IF NOT EXISTS event_date DATE AFTER venue,
ADD COLUMN IF NOT EXISTS start_time TIME AFTER event_date,
ADD COLUMN IF NOT EXISTS end_time TIME AFTER start_time;

-- Update users table - remove college_name requirement (single college)
-- Keep college_name but make it optional or set a default
ALTER TABLE users 
MODIFY COLUMN college_name VARCHAR(255) DEFAULT 'Sample University';

-- Update participants table - remove college_name requirement
ALTER TABLE participants 
MODIFY COLUMN college_name VARCHAR(255) DEFAULT 'Sample University';

-- Create index for clash detection (venue + date + time)
CREATE INDEX IF NOT EXISTS idx_venue_date_time ON events(venue, event_date, start_time, end_time);

-- Update existing events with sample venue and time data
UPDATE events SET 
    venue = 'Main Auditorium',
    event_date = DATE_ADD(CURDATE(), INTERVAL 7 DAY),
    start_time = '10:00:00',
    end_time = '12:00:00'
WHERE venue IS NULL;

