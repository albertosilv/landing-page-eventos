import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { EventStatus, Prisma } from '@prisma/client';
import { decryptJson, encryptJson } from '../../common/security/crypto.util';
import { AuditService } from '../audit/audit.service';
import { ListEventsQueryDto, UpdateCalendarConfigDto } from './dto/events.dto';
import { EventsRepository } from './events.repository';
import { CALENDAR_PROVIDER_PORT, CalendarProviderPort } from './ports/calendar-provider.port';

interface StoredCalendarConfig {
  calendarId?: string;
  publicCalendarUrl?: string;
  useDemoMode?: boolean;
}

interface StoredCalendarSecrets {
  apiKey?: string;
  oauthAccessToken?: string;
}

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly repository: EventsRepository,
    @Inject(CALENDAR_PROVIDER_PORT)
    private readonly calendarProvider: CalendarProviderPort,
    private readonly auditService: AuditService,
  ) {}

  async listPublicEvents(query: ListEventsQueryDto) {
    let events = await this.repository.findPublicEvents({
      category: query.category,
      period: query.period ?? 'all',
      search: query.search,
      includePast: query.includePast === 'true',
    });

    const hasFilters = Boolean(
      query.category || query.search || (query.period && query.period !== 'all'),
    );

    if (events.length === 0 && !hasFilters) {
      const allStored = await this.repository.findAllAdminEvents();
      if (allStored.length === 0) {
        try {
          await this.syncEvents();
          events = await this.repository.findPublicEvents({
            period: 'all',
            includePast: query.includePast === 'true',
          });
        } catch (error) {
          this.logger.warn(
            `Agenda indisponível na carga inicial: ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        }
      }
    }

    const configRecord = await this.repository.getCalendarIntegrationConfig();
    const config = (configRecord?.configJson ?? {}) as StoredCalendarConfig;
    const categories = Array.from(
      new Set(events.map((e) => e.category).filter((c): c is string => Boolean(c))),
    ).sort();

    return {
      events,
      categories,
      publicCalendarUrl: config.publicCalendarUrl ?? null,
      lastSyncAt: configRecord?.lastSyncAt ?? null,
    };
  }

  async getEventById(id: string) {
    const event = await this.repository.findById(id);
    if (!event) {
      throw new NotFoundException('Evento não encontrado.');
    }
    return event;
  }

  listAllAdminEvents() {
    return this.repository.findAllAdminEvents();
  }

  async getAdminConfig() {
    const record = await this.repository.getCalendarIntegrationConfig();
    const config = (record?.configJson ?? {}) as StoredCalendarConfig;
    const secrets = this.parseSecrets(record?.encryptedSecrets);

    return {
      enabled: record?.enabled ?? false,
      useDemoMode: config.useDemoMode ?? true,
      calendarId: config.calendarId ?? process.env.GOOGLE_CALENDAR_ID ?? '',
      publicCalendarUrl: config.publicCalendarUrl ?? '',
      hasApiKey: Boolean(secrets.apiKey || process.env.GOOGLE_CALENDAR_API_KEY),
      hasOAuthToken: Boolean(secrets.oauthAccessToken),
      lastSyncAt: record?.lastSyncAt ?? null,
    };
  }

  async updateAdminConfig(dto: UpdateCalendarConfigDto, userId: string) {
    const current = await this.repository.getCalendarIntegrationConfig();
    const currentConfig = (current?.configJson ?? {}) as StoredCalendarConfig;
    const currentSecrets = this.parseSecrets(current?.encryptedSecrets);

    const nextConfig: StoredCalendarConfig = {
      calendarId: dto.calendarId !== undefined ? dto.calendarId : currentConfig.calendarId,
      publicCalendarUrl:
        dto.publicCalendarUrl !== undefined
          ? dto.publicCalendarUrl
          : currentConfig.publicCalendarUrl,
      useDemoMode: dto.useDemoMode !== undefined ? dto.useDemoMode : (currentConfig.useDemoMode ?? true),
    };

    const nextSecrets: StoredCalendarSecrets = {
      apiKey: dto.apiKey ? dto.apiKey : currentSecrets.apiKey,
      oauthAccessToken: dto.oauthAccessToken
        ? dto.oauthAccessToken
        : currentSecrets.oauthAccessToken,
    };

    await this.repository.upsertCalendarIntegrationConfig({
      enabled: dto.enabled ?? current?.enabled ?? true,
      configJson: nextConfig as Prisma.InputJsonValue,
      encryptedSecrets: encryptJson(nextSecrets as Record<string, unknown>),
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_GOOGLE_CALENDAR_CONFIG',
      entity: 'IntegrationConfig',
      payload: {
        enabled: dto.enabled ?? current?.enabled ?? true,
        useDemoMode: nextConfig.useDemoMode,
        calendarId: nextConfig.calendarId ?? '',
      },
    });

    return this.getAdminConfig();
  }

  @Cron('*/15 * * * *')
  async scheduledSync() {
    const config = await this.repository.getCalendarIntegrationConfig();
    if (!config?.enabled) {
      return;
    }

    try {
      await this.syncEvents();
    } catch (error) {
      this.logger.error(
        `Falha na sincronização periódica do Google Calendar: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  async syncEvents(userId?: string) {
    const record = await this.repository.getCalendarIntegrationConfig();
    const config = (record?.configJson ?? {}) as StoredCalendarConfig;
    const secrets = this.parseSecrets(record?.encryptedSecrets);

    const externalEvents = await this.calendarProvider.fetchEvents({
      calendarId: config.calendarId || process.env.GOOGLE_CALENDAR_ID,
      apiKey: secrets.apiKey || process.env.GOOGLE_CALENDAR_API_KEY,
      oauthAccessToken: secrets.oauthAccessToken,
      useDemoMode: config.useDemoMode ?? true,
    });

    let created = 0;
    let updated = 0;
    let cancelledFromSource = 0;
    const activeExternalIds: string[] = [];

    for (const item of externalEvents) {
      const result = await this.repository.upsertSyncedEvent(item);
      if (item.status === EventStatus.CANCELLED) {
        cancelledFromSource += 1;
      } else {
        activeExternalIds.push(item.externalId);
      }

      if (result.isNew) {
        created += 1;
      } else {
        updated += 1;
      }
    }

    const cancelledMissing = await this.repository.markMissingFutureEventsCancelled(activeExternalIds);
    const syncedAt = new Date();
    await this.repository.updateLastSyncAt(syncedAt);

    const summary = {
      totalFetched: externalEvents.length,
      created,
      updated,
      cancelled: cancelledFromSource + cancelledMissing,
      mode: config.useDemoMode === false && (config.calendarId || process.env.GOOGLE_CALENDAR_ID)
        ? 'GOOGLE_CALENDAR_API'
        : 'DEMO',
      syncedAt: syncedAt.toISOString(),
    };

    if (userId) {
      await this.auditService.log({
        userId,
        action: 'SYNC_GOOGLE_CALENDAR',
        entity: 'Event',
        payload: summary,
      });
    }

    return summary;
  }

  private parseSecrets(raw?: string | null): StoredCalendarSecrets {
    return decryptJson<StoredCalendarSecrets>(raw);
  }
}
