import { Injectable, Logger } from '@nestjs/common';
import { SocialProvider } from '@prisma/client';
import { withRetry } from '../../../common/resilience/retry.util';
import {
  ExternalSocialItem,
  YouTubeFetchConfig,
  YouTubeProviderPort,
} from '../ports/social-provider.port';

interface YouTubeSearchResponse {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      description?: string;
      publishedAt?: string;
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
      };
    };
  }>;
}

@Injectable()
export class YouTubeAdapter implements YouTubeProviderPort {
  private readonly logger = new Logger(YouTubeAdapter.name);

  async fetchVideos(config: YouTubeFetchConfig): Promise<ExternalSocialItem[]> {
    const channelId = config.channelId?.trim();
    const apiKey = config.apiKey?.trim();
    const limit = Math.min(Math.max(config.itemsLimit || 6, 1), 12);

    if (config.useDemoMode || !channelId || !apiKey) {
      this.logger.log('Sincronizando YouTube em Modo Demonstração.');
      return this.buildDemoVideos().slice(0, limit);
    }

    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('channelId', channelId);
    url.searchParams.set('order', 'date');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(limit));
    url.searchParams.set('key', apiKey);

    const payload = await withRetry(async () => {
      const response = await fetch(url.toString());
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`YouTube Data API erro (${response.status}): ${errText.slice(0, 180)}`);
      }
      return (await response.json()) as YouTubeSearchResponse;
    });

    return (payload.items ?? [])
      .filter((item) => Boolean(item.id?.videoId))
      .map((item) => {
        const videoId = item.id!.videoId!;
        return {
          provider: SocialProvider.YOUTUBE,
          externalId: videoId,
          title: item.snippet?.title ?? 'Vídeo Lumina Eventos',
          caption: item.snippet?.description ?? null,
          mediaType: 'VIDEO',
          mediaUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
          thumbnailUrl:
            item.snippet?.thumbnails?.high?.url ??
            item.snippet?.thumbnails?.medium?.url ??
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          permalink: `https://www.youtube.com/watch?v=${videoId}`,
          publishedAt: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt) : new Date(),
        };
      });
  }

  private buildDemoVideos(): ExternalSocialItem[] {
    const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

    return [
      {
        provider: SocialProvider.YOUTUBE,
        externalId: 'jfKfPfyJRdk',
        title: 'Aftermovie Oficial — Congresso de Tecnologia e Inovação',
        caption: 'Confira os melhores momentos, painéis e bastidores do nosso palco principal.',
        mediaType: 'VIDEO',
        mediaUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
        permalink: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        publishedAt: daysAgo(2),
      },
      {
        provider: SocialProvider.YOUTUBE,
        externalId: '5qap5aO4i9A',
        title: 'Bastidores da Produção — Iluminação e Cenografia 360°',
        caption: 'Como nossa equipe técnica prepara grandes arenas e festivais em tempo recorde.',
        mediaType: 'VIDEO',
        mediaUrl: 'https://www.youtube-nocookie.com/embed/5qap5aO4i9A',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
        permalink: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
        publishedAt: daysAgo(7),
      },
      {
        provider: SocialProvider.YOUTUBE,
        externalId: 'DWcJFNfaw9c',
        title: 'Depoimentos — Feira de Negócios e Empreendedorismo',
        caption: 'Expositores e palestrantes compartilham os resultados alcançados no evento.',
        mediaType: 'VIDEO',
        mediaUrl: 'https://www.youtube-nocookie.com/embed/DWcJFNfaw9c',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
        permalink: 'https://www.youtube.com/watch?v=DWcJFNfaw9c',
        publishedAt: daysAgo(15),
      },
    ];
  }
}
