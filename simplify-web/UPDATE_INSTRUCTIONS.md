# Update Instructions - Venue & Clash Detection System

## 🎯 What Changed

The system has been updated from a **multi-college** system to a **single college** system with:
- **Departments/Apartments** organizing events
- **Venues** within the college
- **Time slots** for each event
- **Automatic clash detection** to prevent double-booking

## 📋 Step-by-Step Update Instructions

### Step 1: Update Database Schema

Run the database update script in MySQL:

```sql
-- Option 1: Using MySQL command line
mysql -u root -p simplify_event_db < database/apply_updates.sql

-- Option 2: Using MySQL Workbench or command line
SOURCE database/apply_updates.sql;
```

**Or manually run these commands:**

```sql
USE simplify_event_db;

-- Add venue and time fields
ALTER TABLE events 
ADD COLUMN venue VARCHAR(255) AFTER event_type,
ADD COLUMN event_date DATE AFTER venue,
ADD COLUMN start_time TIME AFTER event_date,
ADD COLUMN end_time TIME AFTER start_time;

-- Create index for clash detection
CREATE INDEX idx_venue_date_time ON events(venue, event_date, start_time, end_time);

-- Update existing events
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
```

### Step 2: Restart Backend Server

1. Stop the backend server (Ctrl+C)
2. Start it again:
   ```powershell
   cd simplify-web\backend
   npm start
   ```

### Step 3: Refresh Frontend

1. Refresh your browser (Ctrl+F5 or hard refresh)
2. The new fields should appear in the Create Event form

## ✅ What's New

### For Organizers:
1. **Venue Field** - Required when creating events
2. **Event Date** - Required date picker
3. **Start Time** - Required time picker
4. **End Time** - Required time picker
5. **Clash Detection** - Automatic warning if venue is already booked

### For All Users:
- Events now show venue and time information
- "College Name" changed to "Department" throughout
- "Organizer" changed to "Department/Organizer"

## 🏛️ Sample Venues

Common venues you can use:
- Main Auditorium
- Seminar Hall
- Sports Complex
- Library Hall
- Conference Room
- Open Ground
- Computer Lab
- Chemistry Lab
- Physics Lab

## ⚠️ Clash Detection

When creating an event:
1. System checks if venue is available at the specified date and time
2. If clash detected:
   - ❌ Event creation is blocked
   - ⚠️ Warning message shows conflicting events
   - 💡 Suggests choosing different venue or time

**Example Clash:**
- Event A: Main Auditorium, Dec 15, 10:00-12:00
- Event B: Main Auditorium, Dec 15, 11:00-13:00
- **Result**: ❌ Clash! Times overlap

## 🔄 Testing

1. **Login as organizer:**
   - Email: `organizer@simplify.com`
   - Password: `organizer123`

2. **Try creating an event:**
   - Fill in all fields including venue, date, and time
   - If you use a venue/time that already exists, you'll see a clash warning

3. **Try creating a conflicting event:**
   - Use same venue, same date, overlapping time
   - Should see clash detection warning

## 📝 Notes

- All existing events have been updated with sample venue and time data
- New events **must** include venue, date, and time
- Clash detection works for both creating and updating events
- System prevents double-booking of venues automatically

## 🐛 Troubleshooting

**If clash detection doesn't work:**
- Check database index was created: `SHOW INDEX FROM events;`
- Verify venue, event_date, start_time, end_time columns exist
- Check backend console for errors

**If events don't show venue/time:**
- Refresh browser
- Check database has venue data: `SELECT venue, event_date FROM events LIMIT 5;`
- Restart backend server

---

**After updating, your system is ready for single-college venue management with clash detection!** 🎉

