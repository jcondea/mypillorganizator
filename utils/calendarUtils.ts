import { CalendarEvent } from '../types';

// Simple UID generator for calendar events
const generateUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Format date to iCalendar format (YYYYMMDDTHHMMSSZ)
const toIcsDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export const generateIcsContent = (events: CalendarEvent[], description: string): string => {
    let icsString = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//AI Prescription Extractor//EN',
    ];

    events.forEach(event => {
        const startDate = new Date(event.start_time);
        const endDate = new Date(event.end_time);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            console.warn("Skipping invalid event date:", event);
            return;
        }

        icsString.push('BEGIN:VEVENT');
        icsString.push(`UID:${generateUID()}`);
        icsString.push(`DTSTAMP:${toIcsDate(new Date())}`);
        icsString.push(`DTSTART:${toIcsDate(startDate)}`);
        icsString.push(`DTEND:${toIcsDate(endDate)}`);
        icsString.push(`SUMMARY:${event.summary}`);
        icsString.push(`DESCRIPTION:${description}`);
        icsString.push('BEGIN:VALARM');
        icsString.push('TRIGGER:-PT15M'); // 15 minutes before
        icsString.push('ACTION:DISPLAY');
        icsString.push('DESCRIPTION:Reminder');
        icsString.push('END:VALARM');
        icsString.push('END:VEVENT');
    });

    icsString.push('END:VCALENDAR');
    return icsString.join('\r\n');
}

export const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}