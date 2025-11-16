# Venue and Clash Detection System

## 🏛️ Single College System

This system is designed for **one college** with multiple **departments/apartments** organizing events at different **venues** within the college.

## 📍 Key Features

### 1. **Venue Management**
- Each event must specify a venue
- Venues are physical locations within the college (e.g., Main Auditorium, Seminar Hall, Sports Complex)
- Venue is a required field when creating events

### 2. **Time Slot Management**
- Each event must have:
  - **Event Date**: The date when the event will occur
  - **Start Time**: When the event begins (HH:MM format)
  - **End Time**: When the event ends (HH:MM format)

### 3. **Clash Detection System** ⚠️
- **Automatic Detection**: When creating or updating an event, the system checks if:
  - The same venue is already booked
  - On the same date
  - During an overlapping time period

- **Clash Logic**: Two events clash if:
  - Same venue
  - Same date
  - Time ranges overlap (e.g., 10:00-12:00 clashes with 11:00-13:00)

- **Warning System**: If a clash is detected:
  - Event creation/update is blocked
  - User receives a detailed error message
  - Shows which events are conflicting
  - Suggests choosing a different venue or time

## 🏢 Sample Venues

Common venues in the system:
- Main Auditorium
- Seminar Hall
- Sports Complex
- Library Hall
- Conference Room
- Open Ground
- Computer Lab
- Chemistry Lab
- Physics Lab

## 📅 Event Structure

Each event now includes:
- **Event Name**: Title of the event
- **Description**: Detailed information
- **Department/Organizer**: Which department is organizing (e.g., Computer Science, Electronics, Mechanical)
- **Venue**: Where the event will take place
- **Date**: When the event will occur
- **Time**: Start and end times
- **Event Type**: Competition, Workshop, Festival, etc.
- **Payment**: Registration fee (if any)

## 🔧 Database Updates

### New Fields in Events Table:
- `venue` VARCHAR(255) - Event venue
- `event_date` DATE - Event date
- `start_time` TIME - Start time
- `end_time` TIME - End time

### Index for Performance:
- Index on `(venue, event_date, start_time, end_time)` for fast clash detection

## 🚀 Usage

### Creating an Event:
1. Login as organizer
2. Click "Create Event"
3. Fill in all required fields including:
   - Venue (required)
   - Event Date (required)
   - Start Time (required)
   - End Time (required)
4. System automatically checks for clashes
5. If clash detected, you'll see a warning with conflicting events
6. Choose different venue or time and try again

### Viewing Events:
- Events display venue and time information
- Events can be filtered by venue, date, or department
- Clash information is visible in event details

## ⚠️ Clash Detection Examples

**Example 1 - Clash Detected:**
- Event A: Main Auditorium, 2024-12-15, 10:00-12:00
- Event B: Main Auditorium, 2024-12-15, 11:00-13:00
- **Result**: ❌ Clash! Time ranges overlap

**Example 2 - No Clash:**
- Event A: Main Auditorium, 2024-12-15, 10:00-12:00
- Event B: Main Auditorium, 2024-12-15, 14:00-16:00
- **Result**: ✅ No clash! Different time slots

**Example 3 - No Clash (Different Venues):**
- Event A: Main Auditorium, 2024-12-15, 10:00-12:00
- Event B: Seminar Hall, 2024-12-15, 10:00-12:00
- **Result**: ✅ No clash! Different venues

## 🔄 Migration Steps

To update existing events:

1. **Run database update script:**
   ```sql
   SOURCE database/update_schema.sql;
   SOURCE database/update_existing_events.sql;
   ```

2. **Or use MySQL:**
   ```bash
   mysql -u root -p simplify_event_db < database/update_schema.sql
   mysql -u root -p simplify_event_db < database/update_existing_events.sql
   ```

3. **Restart backend server** to apply changes

## 📝 Notes

- All events must have venue and time information
- Clash detection runs automatically on create/update
- System prevents double-booking of venues
- Organizers can see conflicting events before finalizing
- Regular users can view venue and time information when browsing events

