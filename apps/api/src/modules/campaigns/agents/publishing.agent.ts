import { Injectable } from '@nestjs/common';
import { CampaignStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { SelectedWeeklyEvent } from './weekly-events.agent';

export interface PublishingInput {
  weekStart: Date;
  weekEnd: Date;
  title: string;
  subtitle: string;
  summary: string;
  ctaText: string;
  ctaUrl: string;
  imageUrlDesktop: string;
  promptUsed: string;
  selectedEvents: SelectedWeeklyEvent[];
  requireApproval: boolean;
  approvedById?: string;
}

@Injectable()
export class PublishingAgent {
  constructor(private readonly prisma: PrismaService) {}

  async createCampaignRecord(input: PublishingInput) {
    // Regra crítica (seção 5.4): não publicar sem aprovação quando requireApproval estiver ativo
    const shouldAutoPublish = !input.requireApproval;

    return this.prisma.$transaction(async (tx) => {
      if (shouldAutoPublish) {
        await tx.campaign.updateMany({
          where: { isActiveHero: true },
          data: { isActiveHero: false },
        });
      }

      return tx.campaign.create({
        data: {
          weekStart: input.weekStart,
          weekEnd: input.weekEnd,
          title: input.title,
          subtitle: input.subtitle,
          summary: input.summary,
          ctaText: input.ctaText,
          ctaUrl: input.ctaUrl,
          imageUrlDesktop: input.imageUrlDesktop,
          promptUsed: input.promptUsed,
          selectedEvents: input.selectedEvents as unknown as Prisma.InputJsonValue,
          status: shouldAutoPublish ? CampaignStatus.PUBLISHED : CampaignStatus.PENDING_APPROVAL,
          isActiveHero: shouldAutoPublish,
          approvedById: shouldAutoPublish ? input.approvedById ?? null : null,
          publishedAt: shouldAutoPublish ? new Date() : null,
        },
      });
    });
  }

  async publishApprovedCampaign(campaignId: string, approverUserId: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.campaign.updateMany({
        where: { isActiveHero: true },
        data: { isActiveHero: false },
      });

      return tx.campaign.update({
        where: { id: campaignId },
        data: {
          status: CampaignStatus.PUBLISHED,
          isActiveHero: true,
          approvedById: approverUserId,
          publishedAt: new Date(),
        },
      });
    });
  }
}
