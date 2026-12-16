import { Injectable, Logger } from '@nestjs/common';
import { EventStatus } from '@prisma/client';
import { withRetry } from '../../../common/resilience/retry.util';
import {
  CalendarFetchConfig,
  CalendarProviderPort,
  ExternalCalendarEvent,
} from '../ports/calendar-provider.port';

interface GoogleCalendarApiItem {
  id: string;
  status?: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

interface GoogleCalendarApiResponse {
  items?: GoogleCalendarApiItem[];
}

@Injectable()
export class GoogleCalendarAdapter implements CalendarProviderPort {
  private readonly logger = new Logger(GoogleCalendarAdapter.name);

  async fetchEvents(config: CalendarFetchConfig): Promise<ExternalCalendarEvent[]> {
    const calendarId = config.calendarId?.trim();
    const apiKey = config.apiKey?.trim();
    const oauthAccessToken = config.oauthAccessToken?.trim();

    if (config.useDemoMode || !calendarId || (!apiKey && !oauthAccessToken)) {
      this.logger.log('Sincronizando agenda em Modo Demonstração (cenário da especificação).');
      return this.buildDemoEvents();
    }

    const nowIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    );
    url.searchParams.set('singleEvents', 'true');
    url.searchParams.set('orderBy', 'startTime');
    url.searchParams.set('timeMin', nowIso);
    url.searchParams.set('showDeleted', 'true');
    url.searchParams.set('maxResults', '100');

    if (apiKey && !oauthAccessToken) {
      url.searchParams.set('key', apiKey);
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (oauthAccessToken) {
      headers.Authorization = `Bearer ${oauthAccessToken}`;
    }

    const payload = await withRetry(async () => {
      const response = await fetch(url.toString(), { headers });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Google Calendar API erro (${response.status}): ${text.slice(0, 200)}`);
      }
      return (await response.json()) as GoogleCalendarApiResponse;
    });

    const items = payload.items ?? [];
    return items
      .filter((item) => Boolean(item.id) && (Boolean(item.start?.dateTime) || Boolean(item.start?.date)))
      .map((item) => this.mapGoogleEvent(item));
  }

  private mapGoogleEvent(item: GoogleCalendarApiItem): ExternalCalendarEvent {
    const startRaw = item.start?.dateTime ?? `${item.start?.date}T09:00:00Z`;
    const endRaw = item.end?.dateTime ?? `${item.end?.date}T18:00:00Z`;
    const title = item.summary?.trim() || 'Evento sem título';
    const description = item.description?.trim() || null;

    return {
      externalId: item.id,
      title,
      description,
      category: this.inferCategory(title, description),
      startAt: new Date(startRaw),
      endAt: new Date(endRaw),
      location: item.location?.trim() || null,
      imageUrl: this.extractImageUrl(description),
      externalLink: item.htmlLink ?? null,
      status: item.status === 'cancelled' ? EventStatus.CANCELLED : EventStatus.CONFIRMED,
    };
  }

  private inferCategory(title: string, description: string | null): string {
    const text = `${title} ${description ?? ''}`.toLowerCase();
    if (text.includes('congresso') || text.includes('seminário') || text.includes('seminario')) {
      return 'Congresso';
    }
    if (text.includes('feira') || text.includes('expo') || text.includes('negócio')) {
      return 'Feira';
    }
    if (text.includes('festival') || text.includes('show') || text.includes('música') || text.includes('musica')) {
      return 'Festival';
    }
    if (text.includes('corporativo') || text.includes('summit') || text.includes('workshop')) {
      return 'Corporativo';
    }
    return 'Evento';
  }

  private extractImageUrl(description: string | null): string | null {
    if (!description) return null;
    const match = description.match(/https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif)/i);
    return match ? match[0] : null;
  }

  private buildDemoEvents(): ExternalCalendarEvent[] {
    const now = new Date();
    const day = (offsetDays: number, hour: number, minute = 0) => {
      const d = new Date(now);
      d.setDate(now.getDate() + offsetDays);
      d.setHours(hour, minute, 0, 0);
      return d;
    };

    return [
      {
        externalId: 'demo-gcal-congresso-tech',
        title: 'Congresso de Tecnologia e Inovação',
        description:
          'Palestras internacionais, trilhas de Inteligência Artificial, painéis de pesquisa aplicada e networking entre empresas, startups e universidades.',
        category: 'Congresso',
        startAt: day(2, 9, 0),
        endAt: day(2, 18, 0),
        location: 'Centro de Convenções — Auditório Principal',
        imageUrl:
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
        externalLink: 'https://calendar.google.com',
        status: EventStatus.CONFIRMED,
      },
      {
        externalId: 'demo-gcal-feira-negocios',
        title: 'Feira de Negócios e Empreendedorismo',
        description:
          'Exposição de marcas regionais e nacionais, rodadas de investimento, mentorias ao vivo e espaço de conexões B2B.',
        category: 'Feira',
        startAt: day(4, 10, 0),
        endAt: day(4, 20, 0),
        location: 'Expo Center — Pavilhão A',
        imageUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
        externalLink: 'https://calendar.google.com',
        status: EventStatus.CONFIRMED,
      },
      {
        externalId: 'demo-gcal-festival-musica',
        title: 'Festival de Música Lumina',
        description:
          'Line-up com atrações nacionais, dois palcos simultâneos com cenografia luminosa, gastronomia autoral e experiências interativas.',
        category: 'Festival',
        startAt: day(6, 17, 0),
        endAt: day(6, 23, 30),
        location: 'Arena Musical — Palco Horizonte',
        imageUrl:
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
        externalLink: 'https://calendar.google.com',
        status: EventStatus.CONFIRMED,
      },
      {
        externalId: 'demo-gcal-summit-lideranca',
        title: 'Summit Corporativo de Liderança & Cultura',
        description:
          'Encontro executivo voltado para gestores e equipes de alta performance com workshops práticos e cases reais.',
        category: 'Corporativo',
        startAt: day(14, 8, 30),
        endAt: day(14, 17, 30),
        location: 'Grand Hotel — Salão Nobre',
        imageUrl:
          'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80',
        externalLink: 'https://calendar.google.com',
        status: EventStatus.CONFIRMED,
      },
    ];
  }
}
