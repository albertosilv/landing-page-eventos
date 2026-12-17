import { Injectable } from '@nestjs/common';
import { IntegrationProvider, Prisma, SocialProvider } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ExternalSocialItem } from './ports/social-provider.port';

@Injectable()
export class SocialRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCachedItems(provider: SocialProvider, limit: number) {
    return this.prisma.socialMediaCache.findMany({
      where: { provider },
      orderBy: { publishedAt: 'desc' },
      take: limit,
    });
  }

  async replaceCacheItems(provider: SocialProvider, items: ExternalSocialItem[]) {
    const now = new Date();
    for (const item of items) {
      await this.prisma.socialMediaCache.upsert({
        where: {
          provider_externalId: {
            provider,
            externalId: item.externalId,
          },
        },
        create: {
          provider,
          externalId: item.externalId,
          title: item.title,
          caption: item.caption,
          mediaType: item.mediaType,
          mediaUrl: item.mediaUrl,
          thumbnailUrl: item.thumbnailUrl,
          permalink: item.permalink,
          publishedAt: item.publishedAt,
          fetchedAt: now,
        },
        update: {
          title: item.title,
          caption: item.caption,
          mediaType: item.mediaType,
          mediaUrl: item.mediaUrl,
          thumbnailUrl: item.thumbnailUrl,
          permalink: item.permalink,
          publishedAt: item.publishedAt,
          fetchedAt: now,
        },
      });
    }
  }

  getIntegrationConfig(provider: IntegrationProvider) {
    return this.prisma.integrationConfig.findUnique({ where: { provider } });
  }

  upsertIntegrationConfig(
    provider: IntegrationProvider,
    data: {
      enabled: boolean;
      itemsLimit: number;
      configJson: Prisma.InputJsonValue;
      encryptedSecrets?: string | null;
      lastSyncAt?: Date;
    },
  ) {
    return this.prisma.integrationConfig.upsert({
      where: { provider },
      create: {
        provider,
        enabled: data.enabled,
        itemsLimit: data.itemsLimit,
        configJson: data.configJson,
        encryptedSecrets: data.encryptedSecrets ?? null,
        lastSyncAt: data.lastSyncAt,
      },
      update: {
        enabled: data.enabled,
        itemsLimit: data.itemsLimit,
        configJson: data.configJson,
        ...(data.encryptedSecrets !== undefined ? { encryptedSecrets: data.encryptedSecrets } : {}),
        ...(data.lastSyncAt ? { lastSyncAt: data.lastSyncAt } : {}),
      },
    });
  }

  updateLastSyncAt(provider: IntegrationProvider, date: Date) {
    return this.prisma.integrationConfig.updateMany({
      where: { provider },
      data: { lastSyncAt: date },
    });
  }
}
