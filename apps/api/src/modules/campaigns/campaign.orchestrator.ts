import { Injectable, Logger } from '@nestjs/common';
import { AgentName, IntegrationProvider, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CopywriterAgent } from './agents/copywriter.agent';
import { PublishingAgent } from './agents/publishing.agent';
import { VisualDesignerAgent } from './agents/visual-designer.agent';
import { WeeklyEventsAgent } from './agents/weekly-events.agent';
import { ImageGenerationRequest, TextGenerationRequest } from './ports/ai-providers.port';

interface SchedulerConfigJson {
  textProvider?: TextGenerationRequest['provider'];
  imageProvider?: ImageGenerationRequest['provider'];
}

@Injectable()
export class CampaignOrchestrator {
  private readonly logger = new Logger(CampaignOrchestrator.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly weeklyEventsAgent: WeeklyEventsAgent,
    private readonly copywriterAgent: CopywriterAgent,
    private readonly visualDesignerAgent: VisualDesignerAgent,
    private readonly publishingAgent: PublishingAgent,
  ) {}

  async generateWeeklyCampaign(triggeredByUserId?: string) {
    const [company, schedulerConfig] = await Promise.all([
      this.prisma.companyProfile.findFirst(),
      this.prisma.integrationConfig.findUnique({
        where: { provider: IntegrationProvider.AI_SCHEDULER },
      }),
    ]);

    const cfgJson = (schedulerConfig?.configJson ?? {}) as SchedulerConfigJson;
    const requireApproval = schedulerConfig?.requireApproval ?? true;
    const brand = (company?.brandIdentityJson ?? {}) as {
      primaryColor?: string;
      toneOfVoice?: string;
      visualGuidelines?: string;
    };

    const companyName = company?.name ?? 'Lumina Eventos';
    const toneOfVoice = brand.toneOfVoice ?? 'Sofisticado, vibrante e profissional';
    const visualGuidelines =
      brand.visualGuidelines ??
      'Iluminação cinematográfica de palco em tons de azul índigo e violeta, sem textos na imagem';
    const primaryColor = brand.primaryColor ?? '#4f46e5';

    // 1. Agente de Eventos Semanais
    const step1Start = Date.now();
    let weeklyResult;
    try {
      weeklyResult = await this.weeklyEventsAgent.run();
      await this.recordLog({
        agentName: AgentName.WEEKLY_EVENTS,
        provider: 'local-prisma',
        status: 'SUCCESS',
        durationMs: Date.now() - step1Start,
        metadata: { eventsSelected: weeklyResult.events.length },
      });
    } catch (error) {
      await this.recordLog({
        agentName: AgentName.WEEKLY_EVENTS,
        provider: 'local-prisma',
        status: 'FAILED',
        durationMs: Date.now() - step1Start,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }

    // 2. Agente Gerador de Conteúdo (Copywriter)
    const step2Start = Date.now();
    let copyResult;
    try {
      copyResult = await this.copywriterAgent.run({
        companyName,
        toneOfVoice,
        events: weeklyResult.events,
        textProvider: cfgJson.textProvider,
      });
      await this.recordLog({
        agentName: AgentName.COPYWRITER,
        provider: copyResult.provider,
        status: 'SUCCESS',
        durationMs: Date.now() - step2Start,
        inputTokens: copyResult.inputTokens,
        outputTokens: copyResult.outputTokens,
        estimatedCostUsd: copyResult.estimatedCostUsd,
      });
    } catch (error) {
      await this.recordLog({
        agentName: AgentName.COPYWRITER,
        provider: cfgJson.textProvider ?? 'mock',
        status: 'FAILED',
        durationMs: Date.now() - step2Start,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }

    // 3. Agente AI Visual Designer
    const step3Start = Date.now();
    let visualResult;
    try {
      visualResult = await this.visualDesignerAgent.run({
        campaignTitle: copyResult.title,
        events: weeklyResult.events,
        visualGuidelines,
        primaryColor,
        textProvider: cfgJson.textProvider,
        imageProvider: cfgJson.imageProvider,
      });
      await this.recordLog({
        agentName: AgentName.VISUAL_DESIGNER,
        provider: visualResult.provider,
        status: 'SUCCESS',
        durationMs: Date.now() - step3Start,
        inputTokens: visualResult.inputTokens,
        outputTokens: visualResult.outputTokens,
        estimatedCostUsd: visualResult.estimatedCostUsd,
      });
    } catch (error) {
      await this.recordLog({
        agentName: AgentName.VISUAL_DESIGNER,
        provider: cfgJson.imageProvider ?? 'mock',
        status: 'FAILED',
        durationMs: Date.now() - step3Start,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }

    // 4. Agente de Publicações
    const step4Start = Date.now();
    try {
      const campaign = await this.publishingAgent.createCampaignRecord({
        weekStart: weeklyResult.weekStart,
        weekEnd: weeklyResult.weekEnd,
        title: copyResult.title,
        subtitle: copyResult.subtitle,
        summary: copyResult.summary,
        ctaText: copyResult.ctaText,
        ctaUrl: copyResult.ctaUrl,
        imageUrlDesktop: visualResult.imageUrlDesktop,
        promptUsed: visualResult.promptUsed,
        selectedEvents: weeklyResult.events,
        requireApproval,
        approvedById: triggeredByUserId,
      });

      await this.recordLog({
        campaignId: campaign.id,
        agentName: AgentName.PUBLISHING,
        provider: 'local-prisma',
        status: 'SUCCESS',
        durationMs: Date.now() - step4Start,
        metadata: {
          campaignStatus: campaign.status,
          autoPublished: campaign.isActiveHero,
        },
      });

      this.logger.log(`Campanha semanal gerada com sucesso: ${campaign.id} (${campaign.status})`);
      return campaign;
    } catch (error) {
      await this.recordLog({
        agentName: AgentName.PUBLISHING,
        provider: 'local-prisma',
        status: 'FAILED',
        durationMs: Date.now() - step4Start,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  private recordLog(input: {
    campaignId?: string;
    agentName: AgentName;
    provider: string;
    status: string;
    durationMs: number;
    inputTokens?: number;
    outputTokens?: number;
    estimatedCostUsd?: number;
    errorMessage?: string;
    metadata?: Record<string, unknown>;
  }) {
    return this.prisma.agentExecutionLog.create({
      data: {
        campaignId: input.campaignId,
        agentName: input.agentName,
        provider: input.provider,
        status: input.status,
        durationMs: input.durationMs,
        inputTokens: input.inputTokens ?? 0,
        outputTokens: input.outputTokens ?? 0,
        estimatedCostUsd: input.estimatedCostUsd ?? 0,
        errorMessage: input.errorMessage,
        metadataJson: input.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  }
}
