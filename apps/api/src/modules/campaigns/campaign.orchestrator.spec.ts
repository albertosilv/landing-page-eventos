import { CampaignStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CopywriterAgent } from './agents/copywriter.agent';
import { PublishingAgent } from './agents/publishing.agent';
import { VisualDesignerAgent } from './agents/visual-designer.agent';
import { WeeklyEventsAgent } from './agents/weekly-events.agent';
import { CampaignOrchestrator } from './campaign.orchestrator';

describe('CampaignOrchestrator', () => {
  const mockPrisma = {
    companyProfile: { findFirst: jest.fn() },
    integrationConfig: { findUnique: jest.fn() },
    agentExecutionLog: { create: jest.fn() },
  } as unknown as PrismaService;

  const mockWeeklyAgent = { run: jest.fn() } as unknown as WeeklyEventsAgent;
  const mockCopyAgent = { run: jest.fn() } as unknown as CopywriterAgent;
  const mockVisualAgent = { run: jest.fn() } as unknown as VisualDesignerAgent;
  const mockPublishAgent = { createCampaignRecord: jest.fn() } as unknown as PublishingAgent;

  let orchestrator: CampaignOrchestrator;

  beforeEach(() => {
    jest.clearAllMocks();
    orchestrator = new CampaignOrchestrator(
      mockPrisma,
      mockWeeklyAgent,
      mockCopyAgent,
      mockVisualAgent,
      mockPublishAgent,
    );
  });

  it('deve executar os 4 agentes em sequência, registrar 4 logs gratuitos e respeitar aprovação', async () => {
    (mockPrisma.companyProfile.findFirst as jest.Mock).mockResolvedValue({
      name: 'Lumina Eventos',
      brandIdentityJson: { primaryColor: '#4f46e5', toneOfVoice: 'Vibrante' },
    });
    (mockPrisma.integrationConfig.findUnique as jest.Mock).mockResolvedValue({
      requireApproval: true,
      configJson: { textProvider: 'mock', imageProvider: 'mock' },
    });

    (mockWeeklyAgent.run as jest.Mock).mockResolvedValue({
      weekStart: new Date('2026-12-14T00:00:00Z'),
      weekEnd: new Date('2026-12-20T23:59:59Z'),
      events: [{ id: 'ev-1', title: 'Congresso de Tech', category: 'Congresso', highlight: true }],
      categories: ['Congresso'],
    });
    (mockCopyAgent.run as jest.Mock).mockResolvedValue({
      title: 'Semana de Inovação Lumina',
      subtitle: 'Tecnologia e conexões reais.',
      summary: 'Resumo da semana.',
      ctaText: 'Ver agenda',
      ctaUrl: '#eventos',
      provider: 'mock-free',
      inputTokens: 120,
      outputTokens: 60,
      estimatedCostUsd: 0,
    });
    (mockVisualAgent.run as jest.Mock).mockResolvedValue({
      imageUrlDesktop: 'https://example.com/hero.jpg',
      promptUsed: 'stage lighting no text',
      provider: 'mock-free + mock-free-backdrop',
      inputTokens: 80,
      outputTokens: 40,
      estimatedCostUsd: 0,
    });
    (mockPublishAgent.createCampaignRecord as jest.Mock).mockResolvedValue({
      id: 'camp-1',
      title: 'Semana de Inovação Lumina',
      status: CampaignStatus.PENDING_APPROVAL,
      isActiveHero: false,
    });

    const result = await orchestrator.generateWeeklyCampaign('admin-1');

    expect(result.status).toBe(CampaignStatus.PENDING_APPROVAL);
    expect(result.isActiveHero).toBe(false);
    expect(mockPrisma.agentExecutionLog.create).toHaveBeenCalledTimes(4);
    expect(mockPublishAgent.createCampaignRecord).toHaveBeenCalledWith(
      expect.objectContaining({ requireApproval: true }),
    );
  });
});
