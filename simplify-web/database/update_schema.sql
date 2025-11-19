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

-- Notifications table for event updates
CREATE TABLE IF NOT EXISTS notifications (
    notification_id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255),
    category VARCHAR(50) DEFAULT 'general',
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_notification (user_id, is_read),
    INDEX idx_event_notification (event_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Department timetable table for AI recommendations
CREATE TABLE IF NOT EXISTS department_timetables (
    timetable_id INT AUTO_INCREMENT PRIMARY KEY,
    department VARCHAR(255) NOT NULL,
    day_of_week ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday','any') NOT NULL,
    slot_start TIME NOT NULL,
    slot_end TIME NOT NULL,
    availability_score TINYINT NOT NULL DEFAULT 5,
    season ENUM('regular','exam','winter_break','summer_break') DEFAULT 'regular',
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_department_day (department, day_of_week)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

