import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { CampaignStatus, IntegrationProvider, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { PublishingAgent } from './agents/publishing.agent';
import { CampaignOrchestrator } from './campaign.orchestrator';
import { UpdateHeroCampaignDto, UpdateSchedulerConfigDto } from './dto/campaigns.dto';

@Injectable()
export class CampaignsService {
  private readonly logger = new Logger(CampaignsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly orchestrator: CampaignOrchestrator,
    private readonly publishingAgent: PublishingAgent,
    private readonly auditService: AuditService,
  ) {}

  // RF08 / CA05: Processo semanal automático toda segunda-feira às 07:00
  @Cron('0 7 * * 1')
  async runWeeklyScheduledCampaign() {
    const config = await this.prisma.integrationConfig.findUnique({
      where: { provider: IntegrationProvider.AI_SCHEDULER },
    });

    if (config && !config.enabled) {
      return;
    }

    try {
      await this.orchestrator.generateWeeklyCampaign();
    } catch (error) {
      // RNF07: Falha na geração não compromete a última campanha publicada
      this.logger.error(
        `Falha na geração semanal automática de campanha: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  listCampaigns() {
    return this.prisma.campaign.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        approvedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async generateNow(userId: string) {
    const campaign = await this.orchestrator.generateWeeklyCampaign(userId);
    await this.auditService.log({
      userId,
      action: 'GENERATE_AI_CAMPAIGN',
      entity: 'Campaign',
      entityId: campaign.id,
      payload: { status: campaign.status, title: campaign.title },
    });
    return campaign;
  }

  async approveAndPublish(id: string, userId: string) {
    const existing = await this.prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Campanha não encontrada.');
    }

    const published = await this.publishingAgent.publishApprovedCampaign(id, userId);
    await this.auditService.log({
      userId,
      action: 'APPROVE_AND_PUBLISH_CAMPAIGN',
      entity: 'Campaign',
      entityId: id,
      payload: { title: published.title },
    });
    return published;
  }

  async rejectCampaign(id: string, userId: string) {
    const existing = await this.prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Campanha não encontrada.');
    }

    const updated = await this.prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.REJECTED,
        isActiveHero: false,
      },
    });

    await this.auditService.log({
      userId,
      action: 'REJECT_CAMPAIGN',
      entity: 'Campaign',
      entityId: id,
      payload: { title: updated.title },
    });

    return updated;
  }

  async updateCampaignTexts(id: string, dto: UpdateHeroCampaignDto, userId: string) {
    const existing = await this.prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Campanha não encontrada.');
    }

    const updated = await this.prisma.campaign.update({
      where: { id },
      data: dto,
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_HERO_CAMPAIGN',
      entity: 'Campaign',
      entityId: id,
      payload: { title: updated.title },
    });

    return updated;
  }

  async listAgentLogs(limit = 50) {
    const logs = await this.prisma.agentExecutionLog.findMany({
      take: Math.min(Math.max(limit, 1), 200),
      orderBy: { startedAt: 'desc' },
    });

    const totals = logs.reduce(
      (acc, item) => ({
        executions: acc.executions + 1,
        inputTokens: acc.inputTokens + item.inputTokens,
        outputTokens: acc.outputTokens + item.outputTokens,
        estimatedCostUsd: acc.estimatedCostUsd + item.estimatedCostUsd,
      }),
      { executions: 0, inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0 },
    );

    return { logs, totals };
  }

  async getSchedulerConfig() {
    const record = await this.prisma.integrationConfig.findUnique({
      where: { provider: IntegrationProvider.AI_SCHEDULER },
    });
    const cfg = (record?.configJson ?? {}) as {
      textProvider?: string;
      imageProvider?: string;
    };

    return {
      enabled: record?.enabled ?? true,
      cronExpression: record?.cronExpression ?? '0 7 * * 1',
      requireApproval: record?.requireApproval ?? true,
      textProvider: cfg.textProvider ?? process.env.AI_TEXT_PROVIDER ?? 'mock',
      imageProvider: cfg.imageProvider ?? process.env.AI_IMAGE_PROVIDER ?? 'mock',
    };
  }

  async updateSchedulerConfig(dto: UpdateSchedulerConfigDto, userId: string) {
    const current = await this.getSchedulerConfig();
    const nextJson = {
      textProvider: dto.textProvider ?? current.textProvider,
      imageProvider: dto.imageProvider ?? current.imageProvider,
    };

    await this.prisma.integrationConfig.upsert({
      where: { provider: IntegrationProvider.AI_SCHEDULER },
      create: {
        provider: IntegrationProvider.AI_SCHEDULER,
        enabled: dto.enabled ?? current.enabled,
        cronExpression: dto.cronExpression ?? current.cronExpression,
        requireApproval: dto.requireApproval ?? current.requireApproval,
        configJson: nextJson as Prisma.InputJsonValue,
      },
      update: {
        enabled: dto.enabled ?? current.enabled,
        cronExpression: dto.cronExpression ?? current.cronExpression,
        requireApproval: dto.requireApproval ?? current.requireApproval,
        configJson: nextJson as Prisma.InputJsonValue,
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_AI_SCHEDULER_CONFIG',
      entity: 'IntegrationConfig',
      payload: {
        enabled: dto.enabled ?? current.enabled,
        cronExpression: dto.cronExpression ?? current.cronExpression,
        requireApproval: dto.requireApproval ?? current.requireApproval,
        ...nextJson,
      },
    });

    return this.getSchedulerConfig();
  }
}
