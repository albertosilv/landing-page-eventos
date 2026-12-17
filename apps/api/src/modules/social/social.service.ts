import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { IntegrationProvider, Prisma, SocialProvider } from '@prisma/client';
import { decryptJson, encryptJson } from '../../common/security/crypto.util';
import { AuditService } from '../audit/audit.service';
import { UpdateInstagramConfigDto, UpdateYouTubeConfigDto } from './dto/social.dto';
import {
  INSTAGRAM_PROVIDER_PORT,
  InstagramProviderPort,
  YOUTUBE_PROVIDER_PORT,
  YouTubeProviderPort,
} from './ports/social-provider.port';
import { SocialRepository } from './social.repository';

interface YouTubeConfigJson {
  channelId?: string;
  channelUrl?: string;
  useDemoMode?: boolean;
}

interface InstagramConfigJson {
  accountId?: string;
  profileUrl?: string;
  useDemoMode?: boolean;
}

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(
    private readonly repository: SocialRepository,
    @Inject(YOUTUBE_PROVIDER_PORT)
    private readonly youtubeProvider: YouTubeProviderPort,
    @Inject(INSTAGRAM_PROVIDER_PORT)
    private readonly instagramProvider: InstagramProviderPort,
    private readonly auditService: AuditService,
  ) {}

  async getPublicYouTubeFeed() {
    const config = await this.repository.getIntegrationConfig(IntegrationProvider.YOUTUBE);
    const limit = config?.itemsLimit ?? 3;
    const cfgJson = (config?.configJson ?? {}) as YouTubeConfigJson;

    let items = await this.repository.findCachedItems(SocialProvider.YOUTUBE, limit);

    // Popula cache inicial automaticamente se estiver vazio
    if (items.length === 0) {
      try {
        await this.syncYouTube();
        items = await this.repository.findCachedItems(SocialProvider.YOUTUBE, limit);
      } catch (error) {
        this.logger.warn(
          `YouTube indisponível na carga inicial: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    return {
      items,
      channelUrl: cfgJson.channelUrl ?? 'https://www.youtube.com',
      lastSyncAt: config?.lastSyncAt ?? null,
    };
  }

  async getPublicInstagramFeed() {
    const config = await this.repository.getIntegrationConfig(IntegrationProvider.INSTAGRAM);
    const limit = config?.itemsLimit ?? 4;
    const cfgJson = (config?.configJson ?? {}) as InstagramConfigJson;

    let items = await this.repository.findCachedItems(SocialProvider.INSTAGRAM, limit);

    if (items.length === 0) {
      try {
        await this.syncInstagram();
        items = await this.repository.findCachedItems(SocialProvider.INSTAGRAM, limit);
      } catch (error) {
        this.logger.warn(
          `Instagram indisponível na carga inicial: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    return {
      items,
      profileUrl: cfgJson.profileUrl ?? 'https://www.instagram.com',
      lastSyncAt: config?.lastSyncAt ?? null,
    };
  }

  // RF34 / RF39: Atualização periódica a cada 2 horas respeitando cotas de API
  @Cron('0 */2 * * *')
  async scheduledSocialSync() {
    try {
      const ytCfg = await this.repository.getIntegrationConfig(IntegrationProvider.YOUTUBE);
      if (ytCfg?.enabled) {
        await this.syncYouTube();
      }
    } catch (error) {
      this.logger.error(`Erro no sync periódico do YouTube: ${String(error)}`);
    }

    try {
      const igCfg = await this.repository.getIntegrationConfig(IntegrationProvider.INSTAGRAM);
      if (igCfg?.enabled) {
        await this.syncInstagram();
      }
    } catch (error) {
      this.logger.error(`Erro no sync periódico do Instagram: ${String(error)}`);
    }
  }

  async syncYouTube(userId?: string) {
    const record = await this.repository.getIntegrationConfig(IntegrationProvider.YOUTUBE);
    const cfg = (record?.configJson ?? {}) as YouTubeConfigJson;
    const secrets = this.parseSecrets<{ apiKey?: string }>(record?.encryptedSecrets);
    const itemsLimit = record?.itemsLimit ?? 3;

    const videos = await this.youtubeProvider.fetchVideos({
      channelId: cfg.channelId || process.env.YOUTUBE_CHANNEL_ID,
      apiKey: secrets.apiKey || process.env.YOUTUBE_API_KEY,
      itemsLimit,
      useDemoMode: cfg.useDemoMode ?? true,
    });

    await this.repository.replaceCacheItems(SocialProvider.YOUTUBE, videos);
    const syncedAt = new Date();
    await this.repository.updateLastSyncAt(IntegrationProvider.YOUTUBE, syncedAt);

    if (userId) {
      await this.auditService.log({
        userId,
        action: 'SYNC_YOUTUBE',
        entity: 'SocialMediaCache',
        payload: { count: videos.length },
      });
    }

    return { provider: 'YOUTUBE', syncedCount: videos.length, syncedAt: syncedAt.toISOString() };
  }

  async syncInstagram(userId?: string) {
    const record = await this.repository.getIntegrationConfig(IntegrationProvider.INSTAGRAM);
    const cfg = (record?.configJson ?? {}) as InstagramConfigJson;
    const secrets = this.parseSecrets<{ accessToken?: string }>(record?.encryptedSecrets);
    const itemsLimit = record?.itemsLimit ?? 4;

    const posts = await this.instagramProvider.fetchPosts({
      accountId: cfg.accountId || process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID,
      accessToken: secrets.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN,
      itemsLimit,
      useDemoMode: cfg.useDemoMode ?? true,
    });

    await this.repository.replaceCacheItems(SocialProvider.INSTAGRAM, posts);
    const syncedAt = new Date();
    await this.repository.updateLastSyncAt(IntegrationProvider.INSTAGRAM, syncedAt);

    if (userId) {
      await this.auditService.log({
        userId,
        action: 'SYNC_INSTAGRAM',
        entity: 'SocialMediaCache',
        payload: { count: posts.length },
      });
    }

    return { provider: 'INSTAGRAM', syncedCount: posts.length, syncedAt: syncedAt.toISOString() };
  }

  async getAdminConfigs() {
    const [yt, ig] = await Promise.all([
      this.repository.getIntegrationConfig(IntegrationProvider.YOUTUBE),
      this.repository.getIntegrationConfig(IntegrationProvider.INSTAGRAM),
    ]);

    const ytJson = (yt?.configJson ?? {}) as YouTubeConfigJson;
    const ytSecrets = this.parseSecrets<{ apiKey?: string }>(yt?.encryptedSecrets);
    const igJson = (ig?.configJson ?? {}) as InstagramConfigJson;
    const igSecrets = this.parseSecrets<{ accessToken?: string }>(ig?.encryptedSecrets);

    return {
      youtube: {
        enabled: yt?.enabled ?? true,
        useDemoMode: ytJson.useDemoMode ?? true,
        channelId: ytJson.channelId ?? process.env.YOUTUBE_CHANNEL_ID ?? '',
        channelUrl: ytJson.channelUrl ?? 'https://www.youtube.com',
        itemsLimit: yt?.itemsLimit ?? 3,
        hasApiKey: Boolean(ytSecrets.apiKey || process.env.YOUTUBE_API_KEY),
        lastSyncAt: yt?.lastSyncAt ?? null,
      },
      instagram: {
        enabled: ig?.enabled ?? true,
        useDemoMode: igJson.useDemoMode ?? true,
        accountId: igJson.accountId ?? process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID ?? '',
        profileUrl: igJson.profileUrl ?? 'https://www.instagram.com',
        itemsLimit: ig?.itemsLimit ?? 4,
        hasAccessToken: Boolean(igSecrets.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN),
        lastSyncAt: ig?.lastSyncAt ?? null,
      },
    };
  }

  async updateYouTubeConfig(dto: UpdateYouTubeConfigDto, userId: string) {
    const current = await this.repository.getIntegrationConfig(IntegrationProvider.YOUTUBE);
    const curJson = (current?.configJson ?? {}) as YouTubeConfigJson;
    const curSecrets = this.parseSecrets<{ apiKey?: string }>(current?.encryptedSecrets);

    const nextJson: YouTubeConfigJson = {
      channelId: dto.channelId !== undefined ? dto.channelId : curJson.channelId,
      channelUrl: dto.channelUrl !== undefined ? dto.channelUrl : curJson.channelUrl,
      useDemoMode: dto.useDemoMode !== undefined ? dto.useDemoMode : (curJson.useDemoMode ?? true),
    };

    const nextSecrets = {
      apiKey: dto.apiKey ? dto.apiKey : curSecrets.apiKey,
    };

    await this.repository.upsertIntegrationConfig(IntegrationProvider.YOUTUBE, {
      enabled: dto.enabled ?? current?.enabled ?? true,
      itemsLimit: dto.itemsLimit ?? current?.itemsLimit ?? 3,
      configJson: nextJson as Prisma.InputJsonValue,
      encryptedSecrets: encryptJson(nextSecrets as Record<string, unknown>),
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_YOUTUBE_CONFIG',
      entity: 'IntegrationConfig',
      payload: { ...nextJson, itemsLimit: dto.itemsLimit ?? current?.itemsLimit ?? 3 },
    });

    return (await this.getAdminConfigs()).youtube;
  }

  async updateInstagramConfig(dto: UpdateInstagramConfigDto, userId: string) {
    const current = await this.repository.getIntegrationConfig(IntegrationProvider.INSTAGRAM);
    const curJson = (current?.configJson ?? {}) as InstagramConfigJson;
    const curSecrets = this.parseSecrets<{ accessToken?: string }>(current?.encryptedSecrets);

    const nextJson: InstagramConfigJson = {
      accountId: dto.accountId !== undefined ? dto.accountId : curJson.accountId,
      profileUrl: dto.profileUrl !== undefined ? dto.profileUrl : curJson.profileUrl,
      useDemoMode: dto.useDemoMode !== undefined ? dto.useDemoMode : (curJson.useDemoMode ?? true),
    };

    const nextSecrets = {
      accessToken: dto.accessToken ? dto.accessToken : curSecrets.accessToken,
    };

    await this.repository.upsertIntegrationConfig(IntegrationProvider.INSTAGRAM, {
      enabled: dto.enabled ?? current?.enabled ?? true,
      itemsLimit: dto.itemsLimit ?? current?.itemsLimit ?? 4,
      configJson: nextJson as Prisma.InputJsonValue,
      encryptedSecrets: encryptJson(nextSecrets as Record<string, unknown>),
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_INSTAGRAM_CONFIG',
      entity: 'IntegrationConfig',
      payload: { ...nextJson, itemsLimit: dto.itemsLimit ?? current?.itemsLimit ?? 4 },
    });

    return (await this.getAdminConfigs()).instagram;
  }

  private parseSecrets<T>(raw?: string | null): T {
    return decryptJson<T>(raw);
  }
}
