-- Sample Data for Testing
-- Note: Passwords are hashed with bcrypt (default password: 'password123')

USE simplify_event_db;

-- Insert sample users
-- Default Organizer Account (for creating events):
-- Email: organizer@simplify.com
-- Password: organizer123
INSERT INTO users (user_id, email, name, password_hash, role, profile_picture, organizer, branch, college_name) VALUES
('user1', 'admin@simplify.com', 'Admin User', '$2b$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZq', 'admin', 'https://via.placeholder.com/150', 'Tech Club', 'Computer Science', 'Sample University'),
('user2', 'organizer@simplify.com', 'Event Organizer', '$2b$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZq', 'organizer', 'https://via.placeholder.com/150', 'Event Organizer', 'All', 'Sample University'),
('user3', 'user@simplify.com', 'Regular User', '$2b$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZq', 'user', 'https://via.placeholder.com/150', NULL, 'Mechanical', 'Sample University');

-- Insert sample events
INSERT INTO events (event_id, event_name, banner_url, long_description, posted_by, posted_by_email, organizer, whatsapp_group, payment_amount, event_type, venue, event_date, start_time, end_time, role) VALUES
('event1', 'Tech Hackathon 2024', 'https://via.placeholder.com/800x400', 'Join us for an exciting 24-hour hackathon where you can showcase your coding skills and win amazing prizes!', 'user1', 'admin@simplify.com', 'Tech Club', 'https://chat.whatsapp.com/tech', 500.00, 'competition', 'Main Auditorium', DATE_ADD(CURDATE(), INTERVAL 10 DAY), '09:00:00', '17:00:00', 'admin'),
('event2', 'Cultural Fest 2024', 'https://via.placeholder.com/800x400', 'Experience the vibrant culture with music, dance, and food from different regions.', 'user2', 'organizer@simplify.com', 'Cultural Club', 'https://chat.whatsapp.com/cultural', 200.00, 'festival', 'Open Ground', DATE_ADD(CURDATE(), INTERVAL 20 DAY), '17:00:00', '21:00:00', 'organizer'),
('event3', 'Workshop on AI/ML', 'https://via.placeholder.com/800x400', 'Learn the fundamentals of Artificial Intelligence and Machine Learning from industry experts.', 'user1', 'admin@simplify.com', 'Tech Club', 'https://chat.whatsapp.com/ai', 300.00, 'workshop', 'Seminar Hall', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '10:00:00', '13:00:00', 'admin');

-- Sample timetable data for AI recommendations
INSERT INTO department_timetables (department, day_of_week, slot_start, slot_end, availability_score, season, notes) VALUES
('Computer Science Department', 'monday', '08:00:00', '09:30:00', 8, 'regular', 'Labs start at 10 AM'),
('Computer Science Department', 'monday', '16:30:00', '18:30:00', 7, 'regular', 'Most lectures end by 4 PM'),
('Computer Science Department', 'saturday', '10:00:00', '13:00:00', 9, 'regular', 'Weekend workshops have best attendance'),
('Electronics Department', 'tuesday', '08:00:00', '09:00:00', 7, 'regular', 'Morning slots before lab batches'),
('Electronics Department', 'friday', '16:00:00', '18:00:00', 8, 'regular', 'Students free after project hours'),
('Mechanical Department', 'wednesday', '17:00:00', '19:00:00', 7, 'regular', 'Shops close by 4 PM'),
('Mechanical Department', 'sunday', '09:00:00', '12:00:00', 9, 'regular', 'Weekend availability highest'),
('Civil Department', 'thursday', '08:00:00', '09:30:00', 7, 'regular', 'Site visits begin after 10 AM'),
('Electrical Department', 'friday', '07:30:00', '09:00:00', 8, 'regular', 'Labs start later in the day'),
('Information Technology Department', 'saturday', '11:00:00', '13:00:00', 9, 'regular', 'Hackathons usually set here'),
('Management Department', 'sunday', '10:00:00', '12:00:00', 9, 'regular', 'Guest lectures scheduled on weekends'),
('Cultural Club', 'saturday', '16:00:00', '19:00:00', 10, 'regular', 'Rehearsals packed during evenings'),
('Tech Club', 'saturday', '09:00:00', '12:00:00', 10, 'regular', 'Weekend meets draw max students'),
('Sports Club', 'sunday', '07:00:00', '10:00:00', 9, 'regular', 'Morning practice ideal'),
('General', 'any', '17:00:00', '19:00:00', 6, 'regular', 'Fallback slot after classes'),
('General', 'saturday', '10:00:00', '12:00:00', 8, 'regular', 'Weekend fallback slot'),
('General', 'sunday', '09:00:00', '11:00:00', 9, 'regular', 'Best generic weekend window'),
('General', 'any', '10:00:00', '12:00:00', 2, 'winter_break', 'Attendance dips sharply during winter break'),
('General', 'any', '10:00:00', '12:00:00', 2, 'summer_break', 'Internships reduce summer presence');

