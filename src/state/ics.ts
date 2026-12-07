import type { Clinic } from '../types';

// Builds the "Add to calendar" file (SPEC 5.8) as iCalendar text. Pure, so it can be tested.
// Hailey review, Dec 2026: the description carries the details, there is an alert the day
// before, and the time zone block is included, which Outlook and some other apps need.

/** How long the calendar entry lasts. The clinic's real end time is not known yet. */
export const CALENDAR_ENTRY_MINUTES = 60;

function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** "20261201T100000" from a date (YYYY-MM-DD) and a time (HH:mm), plus some minutes. */
function localStamp(date: string, time: string, addMinutes = 0): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  // UTC is used only as a calendar to add minutes with; the result is read back as local time.
  const moment = new Date(Date.UTC(year, month - 1, day, hour, minute + addMinutes));
  return (
    `${moment.getUTCFullYear()}${pad(moment.getUTCMonth() + 1)}${pad(moment.getUTCDate())}` +
    `T${pad(moment.getUTCHours())}${pad(moment.getUTCMinutes())}00`
  );
}

function utcStamp(moment: Date): string {
  return moment.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/** Standard and daylight offsets of the US time zones, with the US daylight-saving rules. */
const US_ZONES: Record<string, { standard: string; daylight: string; std: string; dst: string } | undefined> = {
  'America/New_York': { standard: '-0500', daylight: '-0400', std: 'EST', dst: 'EDT' },
  'America/Detroit': { standard: '-0500', daylight: '-0400', std: 'EST', dst: 'EDT' },
  'America/Chicago': { standard: '-0600', daylight: '-0500', std: 'CST', dst: 'CDT' },
  'America/Denver': { standard: '-0700', daylight: '-0600', std: 'MST', dst: 'MDT' },
  'America/Los_Angeles': { standard: '-0800', daylight: '-0700', std: 'PST', dst: 'PDT' },
};

function timeZoneBlock(zone: string): string[] {
  const rule = US_ZONES[zone];
  if (!rule) return [];
  return [
    'BEGIN:VTIMEZONE',
    `TZID:${zone}`,
    'BEGIN:DAYLIGHT',
    `TZOFFSETFROM:${rule.standard}`,
    `TZOFFSETTO:${rule.daylight}`,
    `TZNAME:${rule.dst}`,
    'DTSTART:19700308T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    `TZOFFSETFROM:${rule.daylight}`,
    `TZOFFSETTO:${rule.standard}`,
    `TZNAME:${rule.std}`,
    'DTSTART:19701101T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];
}

interface CalendarEntry {
  clinic: Clinic;
  /** Title of the entry, already in the person's language. */
  title: string;
  /** The details, one per line: who, vaccines, confirmation number, phone, what to bring. */
  description: string;
  /** Text of the alert the day before. */
  alarm: string;
  /** Unique id, for example the confirmation id. */
  uid: string;
  now: Date;
}

export function buildCalendarFile({ clinic, title, description, alarm, uid, now }: CalendarEntry): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The One Care//Vaccine sign-up//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...timeZoneBlock(clinic.timeZone),
    'BEGIN:VEVENT',
    `UID:${escapeText(uid)}@theonecare`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART;TZID=${clinic.timeZone}:${localStamp(clinic.date, clinic.time)}`,
    `DTEND;TZID=${clinic.timeZone}:${localStamp(clinic.date, clinic.time, CALENDAR_ENTRY_MINUTES)}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(`${clinic.pharmacy.name}, ${clinic.address}`)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(alarm)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
