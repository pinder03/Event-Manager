const pool = require('../config/database');

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const HOLIDAY_WINDOWS = [
    {
        label: 'winter_break',
        start: { month: 0, day: 1 },
        end: { month: 0, day: 20 }
    },
    {
        label: 'summer_break',
        start: { month: 5, day: 10 },
        end: { month: 5, day: 30 }
    }
];

const DEFAULT_TIMETABLE = [
    { department: 'Computer Science Department', day_of_week: 'saturday', slot_start: '09:00:00', slot_end: '12:00:00', availability_score: 9, season: 'regular', notes: 'Weekend workshops show strong turnout.' },
    { department: 'Computer Science Department', day_of_week: 'monday', slot_start: '16:30:00', slot_end: '18:30:00', availability_score: 7, season: 'regular', notes: 'Classes typically end by 4 PM.' },
    { department: 'Electronics Department', day_of_week: 'friday', slot_start: '16:00:00', slot_end: '18:00:00', availability_score: 8, season: 'regular', notes: 'Labs finish earlier on Fridays.' },
    { department: 'Mechanical Department', day_of_week: 'sunday', slot_start: '09:00:00', slot_end: '12:00:00', availability_score: 9, season: 'regular', notes: 'Sunday mornings are most free.' },
    { department: 'Cultural Club', day_of_week: 'saturday', slot_start: '16:00:00', slot_end: '19:00:00', availability_score: 10, season: 'regular', notes: 'Evening rehearsals preferred.' },
    { department: 'Tech Club', day_of_week: 'saturday', slot_start: '10:00:00', slot_end: '13:00:00', availability_score: 10, season: 'regular', notes: 'Hackathons usually start mid-morning.' },
    { department: 'General', day_of_week: 'saturday', slot_start: '10:00:00', slot_end: '12:00:00', availability_score: 8, season: 'regular', notes: 'Weekend fallback slot.' },
    { department: 'General', day_of_week: 'sunday', slot_start: '09:00:00', slot_end: '11:00:00', availability_score: 9, season: 'regular', notes: 'Best generic weekend window.' },
    { department: 'General', day_of_week: 'any', slot_start: '17:00:00', slot_end: '19:00:00', availability_score: 6, season: 'regular', notes: 'After-class availability.' },
];

const clampScore = (value) => Math.max(1, Math.min(10, value));

const toISODate = (date) => date.toISOString().split('T')[0];

const cloneDate = (date) => new Date(date.getTime());

const addDays = (date, days) => {
    const d = cloneDate(date);
    d.setDate(d.getDate() + days);
    return d;
};

const getNextDateForDay = (startDate, targetDayIndex) => {
    const date = cloneDate(startDate);
    const diff = (targetDayIndex + 7 - date.getDay()) % 7;
    return addDays(date, diff);
};

const isWithinHoliday = (date) => {
    return HOLIDAY_WINDOWS.find(({ start, end }) => {
        const startDate = new Date(date.getFullYear(), start.month, start.day);
        const endDate = new Date(date.getFullYear(), end.month, end.day);
        return date >= startDate && date <= endDate;
    });
};

const getSeason = (date) => {
    const holiday = isWithinHoliday(date);
    if (holiday) return holiday.label;
    return 'regular';
};

const getAdjustedAnchorDate = (date) => {
    const holidayWindow = isWithinHoliday(date);
    if (!holidayWindow) return date;
    const { end } = holidayWindow;
    return new Date(date.getFullYear(), end.month, end.day + 1);
};

const readTimetableFromDb = async (department) => {
    const [rows] = await pool.execute(
        'SELECT * FROM department_timetables WHERE department = ?',
        [department]
    );
    if (rows.length) {
        return rows;
    }
    const [generalRows] = await pool.execute(
        "SELECT * FROM department_timetables WHERE department = 'General'"
    );
    return generalRows;
};

const getDepartmentSlots = async (department) => {
    try {
        const rows = await readTimetableFromDb(department);
        if (rows.length) {
            return rows;
        }
    } catch (error) {
        if (error.code !== 'ER_NO_SUCH_TABLE') {
            throw error;
        }
        console.warn('[recommendation] Timetable table missing, using defaults.');
    }

    const departmentDefaults = DEFAULT_TIMETABLE.filter(
        (slot) => slot.department === department
    );
    if (departmentDefaults.length) {
        return departmentDefaults;
    }
    return DEFAULT_TIMETABLE.filter((slot) => slot.department === 'General');
};

const buildReason = ({ isWeekend, isHoliday, slotNotes, startHour }) => {
    const reasons = [];
    if (isWeekend) {
        reasons.push('Weekends historically show the highest attendance.');
    } else {
        if (startHour < 9) {
            reasons.push('Morning slot finishes before core classes start.');
        } else if (startHour >= 16) {
            reasons.push('Evening slot begins right after classes end.');
        } else {
            reasons.push('Weekday slot selected close to free hours.');
        }
    }
    if (slotNotes) {
        reasons.push(slotNotes);
    }
    if (isHoliday) {
        reasons.push('Scheduled right after a long break to avoid low attendance.');
    }
    return reasons.join(' ');
};

const recommendTimeSlot = async ({ department, preferredDate }) => {
    const parsedDate = preferredDate ? new Date(preferredDate) : new Date();
    const anchorsDate = isNaN(parsedDate) ? new Date() : parsedDate;
    const baseDate = getAdjustedAnchorDate(anchorsDate);
    const slots = await getDepartmentSlots(department);

    if (!slots.length) {
        throw new Error('No timetable data available. Please seed department_timetables table.');
    }

    const isWeekend = [0, 6].includes(baseDate.getDay());
    const season = getSeason(baseDate);
    const isHoliday = season === 'summer_break' || season === 'winter_break';

    let daySlots = slots.filter(
        (slot) => slot.day_of_week === DAY_NAMES[baseDate.getDay()] || slot.day_of_week === 'any'
    );
    if (!daySlots.length) {
        daySlots = slots;
    }

    const scored = daySlots.map((slot) => {
        const startHour = parseInt(slot.slot_start.split(':')[0], 10);
        let scoreModifier = 0;

        if (isWeekend || slot.day_of_week === 'saturday' || slot.day_of_week === 'sunday') {
            scoreModifier += 3;
        } else if (startHour < 9 || startHour >= 16) {
            scoreModifier += 2;
        } else {
            scoreModifier -= 2;
        }

        if (isHoliday || slot.season === 'winter_break' || slot.season === 'summer_break') {
            scoreModifier -= 4;
        }

        const totalScore = clampScore((slot.availability_score || 5) + scoreModifier);

        const targetDayIndex = DAY_NAMES.indexOf(slot.day_of_week);
        const targetDate =
            (preferredDate && !isHoliday) || targetDayIndex === -1
                ? baseDate
                : getNextDateForDay(baseDate, targetDayIndex);

        return {
            slot,
            score: totalScore,
            targetDate
        };
    });

    scored.sort((a, b) => b.score - a.score);
    const bestSlot = scored[0];

    return {
        department,
        event_date: toISODate(bestSlot.targetDate),
        start_time: bestSlot.slot.slot_start.substring(0, 5),
        end_time: bestSlot.slot.slot_end.substring(0, 5),
        confidence: Number((bestSlot.score / 10).toFixed(2)),
        humanized_date: bestSlot.targetDate.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        }),
        reason: buildReason({
            isWeekend: [0, 6].includes(bestSlot.targetDate.getDay()),
            isHoliday,
            slotNotes: bestSlot.slot.notes,
            startHour: parseInt(bestSlot.slot.slot_start.split(':')[0], 10)
        }),
        meta: {
            dataset_day: bestSlot.slot.day_of_week,
            base_score: bestSlot.slot.availability_score,
            modifier_applied: bestSlot.score
        }
    };
};

module.exports = {
    recommendTimeSlot
};

