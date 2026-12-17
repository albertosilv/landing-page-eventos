import { SocialProvider } from '@prisma/client';

export interface ExternalSocialItem {
  provider: SocialProvider;
  externalId: string;
  title: string | null;
  caption: string | null;
  mediaType: string;
  mediaUrl: string | null;
  thumbnailUrl: string | null;
  permalink: string;
  publishedAt: Date;
}

export interface YouTubeFetchConfig {
  channelId?: string;
  apiKey?: string;
  itemsLimit: number;
  useDemoMode?: boolean;
}

export interface InstagramFetchConfig {
  accountId?: string;
  accessToken?: string;
  itemsLimit: number;
  useDemoMode?: boolean;
}

export const YOUTUBE_PROVIDER_PORT = Symbol('YOUTUBE_PROVIDER_PORT');
export const INSTAGRAM_PROVIDER_PORT = Symbol('INSTAGRAM_PROVIDER_PORT');

export interface YouTubeProviderPort {
  fetchVideos(config: YouTubeFetchConfig): Promise<ExternalSocialItem[]>;
}

export interface InstagramProviderPort {
  fetchPosts(config: InstagramFetchConfig): Promise<ExternalSocialItem[]>;
}
