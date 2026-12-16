import { EventStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { EventsRepository } from './events.repository';
import { EventsService } from './events.service';
import { CalendarProviderPort } from './ports/calendar-provider.port';

describe('EventsService', () => {
  const mockRepository = {
    findPublicEvents: jest.fn(),
    getCalendarIntegrationConfig: jest.fn(),
    upsertSyncedEvent: jest.fn(),
    markMissingFutureEventsCancelled: jest.fn(),
    updateLastSyncAt: jest.fn(),
  } as unknown as EventsRepository;

  const mockProvider: CalendarProviderPort = {
    fetchEvents: jest.fn(),
  };

  const mockAudit = {
    log: jest.fn(),
  } as unknown as AuditService;

  let service: EventsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EventsService(mockRepository, mockProvider, mockAudit);
  });

  it('deve sincronizar eventos novos, atualizados e cancelar os ausentes', async () => {
    (mockRepository.getCalendarIntegrationConfig as jest.Mock).mockResolvedValue({
      enabled: true,
      configJson: { useDemoMode: true },
      encryptedSecrets: null,
    });

    (mockProvider.fetchEvents as jest.Mock).mockResolvedValue([
      {
        externalId: 'ext-1',
        title: 'Congresso de Tecnologia',
        description: 'Desc',
        category: 'Congresso',
        startAt: new Date('2026-12-20T09:00:00Z'),
        endAt: new Date('2026-12-20T18:00:00Z'),
        location: 'Centro',
        imageUrl: null,
        externalLink: null,
        status: EventStatus.CONFIRMED,
      },
      {
        externalId: 'ext-2',
        title: 'Show Cancelado',
        description: null,
        category: 'Festival',
        startAt: new Date('2026-12-22T20:00:00Z'),
        endAt: new Date('2026-12-22T23:00:00Z'),
        location: 'Arena',
        imageUrl: null,
        externalLink: null,
        status: EventStatus.CANCELLED,
      },
    ]);

    (mockRepository.upsertSyncedEvent as jest.Mock)
      .mockResolvedValueOnce({ record: { id: '1' }, isNew: true })
      .mockResolvedValueOnce({ record: { id: '2' }, isNew: false });
    (mockRepository.markMissingFutureEventsCancelled as jest.Mock).mockResolvedValue(1);

    const result = await service.syncEvents('admin-1');

    expect(result.totalFetched).toBe(2);
    expect(result.created).toBe(1);
    expect(result.updated).toBe(1);
    expect(result.cancelled).toBe(2);
    expect(mockRepository.markMissingFutureEventsCancelled).toHaveBeenCalledWith(['ext-1']);
    expect(mockAudit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'SYNC_GOOGLE_CALENDAR', userId: 'admin-1' }),
    );
  });
});
