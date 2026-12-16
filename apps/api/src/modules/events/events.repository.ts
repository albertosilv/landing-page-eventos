import { Injectable } from '@nestjs/common';
import { EventStatus, IntegrationProvider, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ExternalCalendarEvent } from './ports/calendar-provider.port';

export interface FindPublicEventsFilter {
  category?: string;
  period?: 'all' | 'week' | 'month';
  search?: string;
  includePast?: boolean;
}

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPublicEvents(filter: FindPublicEventsFilter = {}) {
    const now = new Date();
    const where: Prisma.EventWhereInput = {
      status: EventStatus.CONFIRMED,
    };

    if (!filter.includePast) {
      where.endAt = { gte: now };
    }

    if (filter.period === 'week') {
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + 7);
      where.startAt = { gte: now, lte: endOfWeek };
    } else if (filter.period === 'month') {
      const endOfMonth = new Date(now);
      endOfMonth.setDate(now.getDate() + 30);
      where.startAt = { gte: now, lte: endOfMonth };
    }

    if (filter.category && filter.category !== 'Todas') {
      where.category = { equals: filter.category, mode: 'insensitive' };
    }

    if (filter.search?.trim()) {
      const q = filter.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { location: { contains: q, mode: 'insensitive' } },
      ];
    }

    return this.prisma.event.findMany({
      where,
      orderBy: { startAt: 'asc' },
    });
  }

  findAllAdminEvents() {
    return this.prisma.event.findMany({
      orderBy: { startAt: 'asc' },
    });
  }

  findById(id: string) {
    return this.prisma.event.findUnique({ where: { id } });
  }

  findEventsInRange(start: Date, end: Date) {
    return this.prisma.event.findMany({
      where: {
        status: EventStatus.CONFIRMED,
        startAt: { gte: start, lte: end },
      },
      orderBy: { startAt: 'asc' },
    });
  }

  async upsertSyncedEvent(event: ExternalCalendarEvent) {
    const existing = await this.prisma.event.findUnique({
      where: { externalId: event.externalId },
      select: { id: true },
    });

    const record = await this.prisma.event.upsert({
      where: { externalId: event.externalId },
      create: {
        externalId: event.externalId,
        title: event.title,
        description: event.description,
        category: event.category,
        startAt: event.startAt,
        endAt: event.endAt,
        location: event.location,
        imageUrl: event.imageUrl,
        externalLink: event.externalLink,
        status: event.status,
        lastSyncedAt: new Date(),
      },
      update: {
        title: event.title,
        description: event.description,
        category: event.category,
        startAt: event.startAt,
        endAt: event.endAt,
        location: event.location,
        imageUrl: event.imageUrl,
        externalLink: event.externalLink,
        status: event.status,
        lastSyncedAt: new Date(),
      },
    });

    return { record, isNew: !existing };
  }

  async markMissingFutureEventsCancelled(activeExternalIds: string[]) {
    const now = new Date();
    const result = await this.prisma.event.updateMany({
      where: {
        status: EventStatus.CONFIRMED,
        endAt: { gte: now },
        externalId: { notIn: activeExternalIds },
      },
      data: {
        status: EventStatus.CANCELLED,
        lastSyncedAt: now,
      },
    });

    return result.count;
  }

  getCalendarIntegrationConfig() {
    return this.prisma.integrationConfig.findUnique({
      where: { provider: IntegrationProvider.GOOGLE_CALENDAR },
    });
  }

  upsertCalendarIntegrationConfig(data: {
    enabled: boolean;
    configJson: Prisma.InputJsonValue;
    encryptedSecrets?: string | null;
    lastSyncAt?: Date;
  }) {
    return this.prisma.integrationConfig.upsert({
      where: { provider: IntegrationProvider.GOOGLE_CALENDAR },
      create: {
        provider: IntegrationProvider.GOOGLE_CALENDAR,
        enabled: data.enabled,
        configJson: data.configJson,
        encryptedSecrets: data.encryptedSecrets ?? null,
        lastSyncAt: data.lastSyncAt,
      },
      update: {
        enabled: data.enabled,
        configJson: data.configJson,
        ...(data.encryptedSecrets !== undefined ? { encryptedSecrets: data.encryptedSecrets } : {}),
        ...(data.lastSyncAt ? { lastSyncAt: data.lastSyncAt } : {}),
      },
    });
  }

  updateLastSyncAt(date: Date) {
    return this.prisma.integrationConfig.updateMany({
      where: { provider: IntegrationProvider.GOOGLE_CALENDAR },
      data: { lastSyncAt: date },
    });
  }
}
