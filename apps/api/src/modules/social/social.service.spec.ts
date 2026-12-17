import { SocialProvider } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { InstagramProviderPort, YouTubeProviderPort } from './ports/social-provider.port';
import { SocialRepository } from './social.repository';
import { SocialService } from './social.service';

describe('SocialService', () => {
  const mockRepo = {
    findCachedItems: jest.fn(),
    replaceCacheItems: jest.fn(),
    getIntegrationConfig: jest.fn(),
    updateLastSyncAt: jest.fn(),
  } as unknown as SocialRepository;

  const mockYouTube: YouTubeProviderPort = { fetchVideos: jest.fn() };
  const mockInstagram: InstagramProviderPort = { fetchPosts: jest.fn() };
  const mockAudit = { log: jest.fn() } as unknown as AuditService;

  let service: SocialService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new SocialService(mockRepo, mockYouTube, mockInstagram, mockAudit);
  });

  it('deve sincronizar vídeos do YouTube, gravar no cache e registrar auditoria', async () => {
    (mockRepo.getIntegrationConfig as jest.Mock).mockResolvedValue({
      itemsLimit: 3,
      configJson: { useDemoMode: true },
      encryptedSecrets: null,
    });
    (mockYouTube.fetchVideos as jest.Mock).mockResolvedValue([
      {
        provider: SocialProvider.YOUTUBE,
        externalId: 'vid-1',
        title: 'Aftermovie',
        caption: 'Resumo',
        mediaType: 'VIDEO',
        mediaUrl: 'https://youtube.com/embed/vid-1',
        thumbnailUrl: 'https://img.example.com/1.jpg',
        permalink: 'https://youtube.com/watch?v=vid-1',
        publishedAt: new Date(),
      },
    ]);

    const result = await service.syncYouTube('admin-1');

    expect(result.syncedCount).toBe(1);
    expect(mockRepo.replaceCacheItems).toHaveBeenCalledWith(
      SocialProvider.YOUTUBE,
      expect.any(Array),
    );
    expect(mockAudit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'SYNC_YOUTUBE', userId: 'admin-1' }),
    );
  });

  it('deve retornar lista vazia sem quebrar quando API externa falha e cache está vazio (RNF03)', async () => {
    (mockRepo.getIntegrationConfig as jest.Mock).mockResolvedValue({
      itemsLimit: 4,
      configJson: { useDemoMode: false },
      encryptedSecrets: null,
    });
    (mockRepo.findCachedItems as jest.Mock).mockResolvedValue([]);
    (mockInstagram.fetchPosts as jest.Mock).mockRejectedValue(new Error('Meta API timeout'));

    const feed = await service.getPublicInstagramFeed();

    expect(feed.items).toEqual([]);
  });
});
