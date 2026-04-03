/**
 * API Route: /api/gcal
 *
 * Fetches events from ALL of the user's Google Calendars for a given date.
 * Reads OAuth tokens from the MCP server's .tokens.json file.
 *
 * Query params:
 *   ?date=YYYY-MM-DD  — the day to fetch events for
 *
 * Returns JSON array of events with calendar name, title, start/end times.
 */

import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { readFileSync, existsSync } from 'fs';

// Local paths — only work in development. In production, returns empty events gracefully.
const CREDENTIALS_PATH = '/home/fmadey/mpcs-dbs/google-calendar-credentials.json';
const TOKENS_PATH = '/home/fmadey/mpcs-dbs/google-calendar-mcp/.tokens.json';

function getAuth() {
  if (!existsSync(CREDENTIALS_PATH) || !existsSync(TOKENS_PATH)) {
    return null; // Gracefully return null in production / when not configured
  }

  const creds = JSON.parse(readFileSync(CREDENTIALS_PATH, 'utf-8'));
  const tokens = JSON.parse(readFileSync(TOKENS_PATH, 'utf-8'));
  const { client_id, client_secret } = creds.installed;

  const oauth2 = new google.auth.OAuth2(client_id, client_secret, 'http://localhost:3333/callback');
  oauth2.setCredentials(tokens);
  return oauth2;
}

export async function GET(request: NextRequest) {
  try {
    const date = request.nextUrl.searchParams.get('date');
    if (!date) {
      return NextResponse.json({ error: 'Missing ?date=YYYY-MM-DD parameter' }, { status: 400 });
    }

    const auth = getAuth();
    if (!auth) {
      return NextResponse.json([]); // No Google auth configured — return empty
    }
    const calendar = google.calendar({ version: 'v3', auth });

    // Get all calendars
    const calList = await calendar.calendarList.list();
    const calendars = calList.data.items || [];

    // Query each calendar for the given day (using local timezone)
    const timeMin = `${date}T00:00:00-05:00`;
    const timeMax = `${date}T23:59:59-05:00`;

    const results = await Promise.allSettled(
      calendars.map(async (cal) => {
        const response = await calendar.events.list({
          calendarId: cal.id!,
          timeMin,
          timeMax,
          maxResults: 50,
          singleEvents: true,
          orderBy: 'startTime',
        });
        return {
          calendarName: cal.summary || 'Unknown',
          calendarColor: cal.backgroundColor || '#A0755A',
          events: response.data.items || [],
        };
      })
    );

    // Flatten into a unified list
    const allEvents: Array<{
      id: string;
      title: string;
      calendarName: string;
      calendarColor: string;
      startTime: string;
      endTime: string;
      allDay: boolean;
    }> = [];

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;
      for (const event of result.value.events) {
        // Skip all-day events for the radial clock (they don't have times)
        const isAllDay = !event.start?.dateTime;
        const startTime = event.start?.dateTime
          ? new Date(event.start.dateTime).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
          : '00:00';
        const endTime = event.end?.dateTime
          ? new Date(event.end.dateTime).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
          : '23:59';

        allEvents.push({
          id: event.id || '',
          title: event.summary || '(no title)',
          calendarName: result.value.calendarName,
          calendarColor: result.value.calendarColor,
          startTime,
          endTime,
          allDay: isAllDay,
        });
      }
    }

    // Sort by start time
    allEvents.sort((a, b) => a.startTime.localeCompare(b.startTime));

    return NextResponse.json(allEvents);
  } catch (err: any) {
    console.error('Google Calendar API error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
