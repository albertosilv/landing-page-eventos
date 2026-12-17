import { BadRequestException, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CampaignStatus, IntegrationProvider, Prisma } from '@prisma/client';
import { CronJob } from 'cron';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { PublishingAgent } from './agents/publishing.agent';
import { CampaignOrchestrator } from './campaign.orchestrator';
import { UpdateHeroCampaignDto, UpdateSchedulerConfigDto } from './dto/campaigns.dto';

const WEEKLY_CRON_JOB_NAME = 'weekly-ai-campaign-job';

@Injectable()
export class CampaignsService implements OnModuleInit {
  private readonly logger = new Logger(CampaignsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly orchestrator: CampaignOrchestrator,
    private readonly publishingAgent: PublishingAgent,
    private readonly auditService: AuditService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  async onModuleInit() {
    try {
      const cfg = await this.getSchedulerConfig();
      this.registerDynamicCronJob(cfg.cronExpression, cfg.enabled);
    } catch (error) {
      this.logger.warn(
        `Não foi possível carregar cron salvo na inicialização; usando padrão (0 7 * * 1): ${String(error)}`,
      );
      this.registerDynamicCronJob('0 7 * * 1', true);
    }
  }

  private registerDynamicCronJob(expression: string, enabled: boolean) {
    if (this.schedulerRegistry.doesExist('cron', WEEKLY_CRON_JOB_NAME)) {
      this.schedulerRegistry.deleteCronJob(WEEKLY_CRON_JOB_NAME);
    }

    if (!enabled) {
      this.logger.log('Agendamento semanal automático de campanhas está desabilitado.');
      return;
    }

    try {
      const job = new CronJob(expression, () => {
        void this.runWeeklyScheduledCampaign();
      });
      this.schedulerRegistry.addCronJob(WEEKLY_CRON_JOB_NAME, job);
      job.start();
      this.logger.log(`Agendamento semanal de campanhas registrado com cron: "${expression}"`);
    } catch {
      throw new BadRequestException(
        `Expressão cron inválida: "${expression}". Exemplo válido: "0 7 * * 1" (toda segunda-feira às 07:00).`,
      );
    }
  }

  // RF08 / RF50 / CA05: Executado conforme expressão cron dinâmica (padrão: segunda-feira 07:00)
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

    const nextCron = dto.cronExpression ?? current.cronExpression;
    const nextEnabled = dto.enabled ?? current.enabled;
    this.registerDynamicCronJob(nextCron, nextEnabled);

    await this.prisma.integrationConfig.upsert({
      where: { provider: IntegrationProvider.AI_SCHEDULER },
      create: {
        provider: IntegrationProvider.AI_SCHEDULER,
        enabled: nextEnabled,
        cronExpression: nextCron,
        requireApproval: dto.requireApproval ?? current.requireApproval,
        configJson: nextJson as Prisma.InputJsonValue,
      },
      update: {
        enabled: nextEnabled,
        cronExpression: nextCron,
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
