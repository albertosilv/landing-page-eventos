import { Injectable, Logger } from '@nestjs/common';
import { SocialProvider } from '@prisma/client';
import { withRetry } from '../../../common/resilience/retry.util';
import {
  ExternalSocialItem,
  InstagramFetchConfig,
  InstagramProviderPort,
} from '../ports/social-provider.port';

interface InstagramGraphResponse {
  data?: Array<{
    id: string;
    caption?: string;
    media_type?: string;
    media_url?: string;
    thumbnail_url?: string;
    permalink?: string;
    timestamp?: string;
  }>;
}

@Injectable()
export class InstagramAdapter implements InstagramProviderPort {
  private readonly logger = new Logger(InstagramAdapter.name);

  async fetchPosts(config: InstagramFetchConfig): Promise<ExternalSocialItem[]> {
    const accountId = config.accountId?.trim();
    const accessToken = config.accessToken?.trim();
    const limit = Math.min(Math.max(config.itemsLimit || 6, 1), 12);

    if (config.useDemoMode || !accountId || !accessToken) {
      this.logger.log('Sincronizando Instagram em Modo Demonstração.');
      return this.buildDemoPosts().slice(0, limit);
    }

    const url = new URL(`https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media`);
    url.searchParams.set(
      'fields',
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp',
    );
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('access_token', accessToken);

    const payload = await withRetry(async () => {
      const response = await fetch(url.toString());
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Instagram Graph API erro (${response.status}): ${errText.slice(0, 180)}`);
      }
      return (await response.json()) as InstagramGraphResponse;
    });

    return (payload.data ?? []).map((item) => ({
      provider: SocialProvider.INSTAGRAM,
      externalId: item.id,
      title: null,
      caption: item.caption ?? null,
      mediaType: item.media_type ?? 'IMAGE',
      mediaUrl: item.media_url ?? null,
      thumbnailUrl: item.thumbnail_url ?? item.media_url ?? null,
      permalink: item.permalink ?? 'https://www.instagram.com',
      publishedAt: item.timestamp ? new Date(item.timestamp) : new Date(),
    }));
  }

  private buildDemoPosts(): ExternalSocialItem[] {
    const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

    return [
      {
        provider: SocialProvider.INSTAGRAM,
        externalId: 'demo-ig-1',
        title: null,
        caption:
          'Contagem regressiva para o Congresso de Tecnologia e Inovação! Palco principal pronto e cenografia afinada. #LuminaEventos',
        mediaType: 'IMAGE',
        mediaUrl:
          'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
        permalink: 'https://www.instagram.com',
        publishedAt: daysAgo(1),
      },
      {
        provider: SocialProvider.INSTAGRAM,
        externalId: 'demo-ig-2',
        title: null,
        caption:
          'Energia indescritível no encerramento do nosso último festival! Obrigado a cada pessoa que vibrou com a gente.',
        mediaType: 'IMAGE',
        mediaUrl:
          'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
        permalink: 'https://www.instagram.com',
        publishedAt: daysAgo(3),
      },
      {
        provider: SocialProvider.INSTAGRAM,
        externalId: 'demo-ig-3',
        title: null,
        caption:
          'Networking que gera negócios reais na Feira de Empreendedorismo. Mais de 80 expositores confirmados!',
        mediaType: 'IMAGE',
        mediaUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        permalink: 'https://www.instagram.com',
        publishedAt: daysAgo(5),
      },
      {
        provider: SocialProvider.INSTAGRAM,
        externalId: 'demo-ig-4',
        title: null,
        caption:
          'Teste de luz e som na Arena Musical. Cada detalhe técnico pensado para uma experiência memorável.',
        mediaType: 'VIDEO',
        mediaUrl:
          'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
        permalink: 'https://www.instagram.com',
        publishedAt: daysAgo(8),
      },
    ];
  }
}
