// Script to add default events to the database
const pool = require('./config/database');
require('dotenv').config();

async function seedEvents() {
    try {
        console.log('🌱 Seeding events...');
        
        // Check if users exist first
        const [users] = await pool.execute('SELECT user_id, email, name FROM users LIMIT 3');
        
        if (users.length === 0) {
            console.log('❌ No users found! Creating a test user first...');
            const testUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const bcrypt = require('bcryptjs');
            const passwordHash = await bcrypt.hash('password123', 10);
            
            await pool.execute(
                `INSERT INTO users (user_id, email, name, password_hash, role, organizer, branch, college_name)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [testUserId, 'admin@simplify.com', 'Admin User', passwordHash, 'admin', 'Tech Club', 'Computer Science', 'Sample University']
            );
            
            users.push({ user_id: testUserId, email: 'admin@simplify.com', name: 'Admin User' });
            console.log('✅ Test user created:', testUserId);
        }
        
        const postedBy = users[0].user_id;
        const postedByEmail = users[0].email;
        
        // Check existing events
        const [existingEvents] = await pool.execute('SELECT COUNT(*) as count FROM events');
        console.log(`📊 Current events in database: ${existingEvents[0].count}`);
        
        // Delete existing events if any (optional - comment out if you want to keep them)
        // await pool.execute('DELETE FROM events');
        // console.log('🗑️  Cleared existing events');
        
        // Sample events to insert
        const sampleEvents = [
            {
                event_id: `event_${Date.now()}_1`,
                event_name: 'Tech Hackathon 2024',
                banner_url: 'https://via.placeholder.com/800x400/4A90E2/FFFFFF?text=Tech+Hackathon+2024',
                long_description: 'Join us for an exciting 24-hour hackathon where you can showcase your coding skills and win amazing prizes! This event is open to all skill levels. Teams will compete to build innovative solutions to real-world problems.',
                organizer: 'Tech Club',
                whatsapp_group: 'https://chat.whatsapp.com/tech2024',
                payment_amount: 500.00,
                event_type: 'competition',
                role: 'admin'
            },
            {
                event_id: `event_${Date.now()}_2`,
                event_name: 'Cultural Fest 2024',
                banner_url: 'https://via.placeholder.com/800x400/E94B3C/FFFFFF?text=Cultural+Fest+2024',
                long_description: 'Experience the vibrant culture with music, dance, and food from different regions. A celebration of diversity and creativity! Join us for performances, workshops, and cultural exchange activities.',
                organizer: 'Cultural Club',
                whatsapp_group: 'https://chat.whatsapp.com/cultural2024',
                payment_amount: 200.00,
                event_type: 'festival',
                role: 'organizer'
            },
            {
                event_id: `event_${Date.now()}_3`,
                event_name: 'Workshop on AI/ML',
                banner_url: 'https://via.placeholder.com/800x400/50C878/FFFFFF?text=AI+ML+Workshop',
                long_description: 'Learn the fundamentals of Artificial Intelligence and Machine Learning from industry experts. Hands-on sessions with practical examples and real-world applications. Perfect for beginners and intermediate learners.',
                organizer: 'Tech Club',
                whatsapp_group: 'https://chat.whatsapp.com/aiml2024',
                payment_amount: 300.00,
                event_type: 'workshop',
                role: 'admin'
            },
            {
                event_id: `event_${Date.now()}_4`,
                event_name: 'Coding Bootcamp',
                banner_url: 'https://via.placeholder.com/800x400/FF6B6B/FFFFFF?text=Coding+Bootcamp',
                long_description: 'Intensive coding bootcamp covering web development, data structures, and algorithms. Perfect for students preparing for placements and coding competitions.',
                organizer: 'Tech Club',
                whatsapp_group: 'https://chat.whatsapp.com/bootcamp2024',
                payment_amount: 0.00,
                event_type: 'workshop',
                role: 'admin'
            },
            {
                event_id: `event_${Date.now()}_5`,
                event_name: 'Startup Pitch Competition',
                banner_url: 'https://via.placeholder.com/800x400/9B59B6/FFFFFF?text=Startup+Pitch',
                long_description: 'Showcase your startup ideas to industry leaders and investors. Top pitches will receive mentorship and funding opportunities. Open to all students with innovative business ideas.',
                organizer: 'Entrepreneurship Cell',
                whatsapp_group: 'https://chat.whatsapp.com/startup2024',
                payment_amount: 400.00,
                event_type: 'competition',
                role: 'organizer'
            }
        ];
        
        let inserted = 0;
        let skipped = 0;
        
        for (const event of sampleEvents) {
            try {
                // Check if event already exists
                const [existing] = await pool.execute(
                    'SELECT event_id FROM events WHERE event_id = ?',
                    [event.event_id]
                );
                
                if (existing.length > 0) {
                    console.log(`⏭️  Skipping ${event.event_name} - already exists`);
                    skipped++;
                    continue;
                }
                
                await pool.execute(
                    `INSERT INTO events 
                     (event_id, event_name, banner_url, long_description, posted_by, posted_by_email, 
                      organizer, whatsapp_group, payment_amount, event_type, role, created_at, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
                    [
                        event.event_id,
                        event.event_name,
                        event.banner_url,
                        event.long_description,
                        postedBy,
                        postedByEmail,
                        event.organizer,
                        event.whatsapp_group,
                        event.payment_amount,
                        event.event_type,
                        event.role
                    ]
                );
                
                console.log(`✅ Inserted: ${event.event_name}`);
                inserted++;
            } catch (error) {
                console.error(`❌ Error inserting ${event.event_name}:`, error.message);
            }
        }
        
        // Verify inserted events
        const [finalCount] = await pool.execute('SELECT COUNT(*) as total FROM events');
        console.log(`\n📊 Final event count: ${finalCount[0].total}`);
        console.log(`✅ Inserted: ${inserted} events`);
        console.log(`⏭️  Skipped: ${skipped} events`);
        
        // Show all events
        const [allEvents] = await pool.execute(
            'SELECT event_id, event_name, organizer, event_type FROM events ORDER BY created_at DESC'
        );
        console.log('\n📋 All events in database:');
        allEvents.forEach((event, index) => {
            console.log(`${index + 1}. ${event.event_name} (${event.organizer}) - ${event.event_type}`);
        });
        
        console.log('\n🎉 Seeding complete!');
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Seeding error:', error);
        console.error('Error details:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

seedEvents();

