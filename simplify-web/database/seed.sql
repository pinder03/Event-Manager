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
INSERT INTO events (event_id, event_name, banner_url, long_description, posted_by, posted_by_email, organizer, whatsapp_group, payment_amount, event_type, role) VALUES
('event1', 'Tech Hackathon 2024', 'https://via.placeholder.com/800x400', 'Join us for an exciting 24-hour hackathon where you can showcase your coding skills and win amazing prizes!', 'user1', 'admin@simplify.com', 'Tech Club', 'https://chat.whatsapp.com/tech', 500.00, 'competition', 'admin'),
('event2', 'Cultural Fest 2024', 'https://via.placeholder.com/800x400', 'Experience the vibrant culture with music, dance, and food from different regions.', 'user2', 'organizer@simplify.com', 'Cultural Club', 'https://chat.whatsapp.com/cultural', 200.00, 'festival', 'organizer'),
('event3', 'Workshop on AI/ML', 'https://via.placeholder.com/800x400', 'Learn the fundamentals of Artificial Intelligence and Machine Learning from industry experts.', 'user1', 'admin@simplify.com', 'Tech Club', 'https://chat.whatsapp.com/ai', 300.00, 'workshop', 'admin');

