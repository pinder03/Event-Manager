// Script to create a default organizer account
const pool = require('./config/database');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createOrganizer() {
    try {
        console.log('👤 Creating default organizer account...');
        
        // Default organizer credentials
        const organizerEmail = 'organizer@simplify.com';
        const organizerPassword = 'organizer123'; // Default password
        const organizerName = 'Event Organizer';
        
        // Check if organizer already exists
        const [existing] = await pool.execute(
            'SELECT user_id, email FROM users WHERE email = ?',
            [organizerEmail]
        );
        
        if (existing.length > 0) {
            console.log('⚠️  Organizer already exists!');
            console.log(`📧 Email: ${organizerEmail}`);
            console.log(`🔑 Password: ${organizerPassword}`);
            console.log(`👤 User ID: ${existing[0].user_id}`);
            
            // Update password hash and role to organizer
            const passwordHash = await bcrypt.hash(organizerPassword, 10);
            await pool.execute(
                'UPDATE users SET role = ?, organizer = ?, password_hash = ? WHERE email = ?',
                ['organizer', 'Event Organizer', passwordHash, organizerEmail]
            );
            console.log('✅ Updated role to organizer and set password');
            
            console.log('\n📋 Organizer Login Credentials:');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log(`📧 Email:    ${organizerEmail}`);
            console.log(`🔑 Password: ${organizerPassword}`);
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('\n💡 Use these credentials to login and create events!');
            
            process.exit(0);
        }
        
        // Hash password
        const passwordHash = await bcrypt.hash(organizerPassword, 10);
        const userId = `organizer_${Date.now()}`;
        
        // Create organizer user
        await pool.execute(
            `INSERT INTO users (user_id, email, name, password_hash, role, organizer, branch, college_name, profile_picture)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                organizerEmail,
                organizerName,
                passwordHash,
                'organizer',
                'Event Organizer',
                'All',
                'Sample University',
                'https://via.placeholder.com/150'
            ]
        );
        
        console.log('✅ Default organizer account created successfully!');
        console.log('\n📋 Organizer Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📧 Email:    ${organizerEmail}`);
        console.log(`🔑 Password: ${organizerPassword}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n💡 Use these credentials to login and create events!');
        console.log('⚠️  Keep these credentials secure!');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating organizer:', error.message);
        console.error('Error details:', error);
        process.exit(1);
    }
}

createOrganizer();

