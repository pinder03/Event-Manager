-- Fix for MySQL 8.0 reserved keyword issue
-- Run this if you got errors when creating the database

USE simplify_event_db;

-- Drop tables that failed to create properly
DROP TABLE IF EXISTS leaderboard;
DROP TABLE IF EXISTS participants;

-- Recreate Participants Table with escaped rank
CREATE TABLE IF NOT EXISTS participants (
    participant_id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    branch VARCHAR(100),
    college_name VARCHAR(255),
    profile_picture TEXT,
    organizer VARCHAR(255),
    whatsapp_group VARCHAR(255),
    registration_date DATE,
    certificate_url TEXT,
    proof_url TEXT,
    `rank` INT DEFAULT 0,
    payment_status VARCHAR(50) DEFAULT 'pending',
    payment_id VARCHAR(255),
    payment_api VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_event (user_id, event_id),
    INDEX idx_user_id (user_id),
    INDEX idx_event_id (event_id),
    INDEX idx_organizer (organizer),
    INDEX idx_payment_status (payment_status),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Recreate Leaderboard Table with escaped rank
CREATE TABLE IF NOT EXISTS leaderboard (
    leaderboard_id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    `rank` INT NOT NULL,
    profile_picture TEXT,
    college_name VARCHAR(255),
    branch VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_event_id (event_id),
    INDEX idx_rank (`rank`),
    INDEX idx_user_id (user_id),
    FOREIGN KEY (participant_id) REFERENCES participants(participant_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

