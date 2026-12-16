import { EventStatus } from '@prisma/client';

export interface ExternalCalendarEvent {
  externalId: string;
  title: string;
  description: string | null;
  category: string | null;
  startAt: Date;
  endAt: Date;
  location: string | null;
  imageUrl: string | null;
  externalLink: string | null;
  status: EventStatus;
}

export interface CalendarFetchConfig {
  calendarId?: string;
  apiKey?: string;
  oauthAccessToken?: string;
  useDemoMode?: boolean;
}

export const CALENDAR_PROVIDER_PORT = Symbol('CALENDAR_PROVIDER_PORT');

export interface CalendarProviderPort {
  fetchEvents(config: CalendarFetchConfig): Promise<ExternalCalendarEvent[]>;
}
