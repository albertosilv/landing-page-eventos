import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { CopywriterAgent } from './agents/copywriter.agent';
import { PublishingAgent } from './agents/publishing.agent';
import { VisualDesignerAgent } from './agents/visual-designer.agent';
import { WeeklyEventsAgent } from './agents/weekly-events.agent';
import { CampaignOrchestrator } from './campaign.orchestrator';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { IMAGE_AI_PORT, IMAGE_STORAGE_PORT, TEXT_AI_PORT } from './ports/ai-providers.port';
import { FreeImageAiProvider } from './providers/free-image-ai.provider';
import { FreeTextAiProvider } from './providers/free-text-ai.provider';
import { LocalImageStorageAdapter } from './providers/local-storage.adapter';

@Module({
  imports: [EventsModule],
  controllers: [CampaignsController],
  providers: [
    WeeklyEventsAgent,
    CopywriterAgent,
    VisualDesignerAgent,
    PublishingAgent,
    CampaignOrchestrator,
    CampaignsService,
    { provide: TEXT_AI_PORT, useClass: FreeTextAiProvider },
    { provide: IMAGE_AI_PORT, useClass: FreeImageAiProvider },
    { provide: IMAGE_STORAGE_PORT, useClass: LocalImageStorageAdapter },
  ],
  exports: [CampaignsService, CampaignOrchestrator],
})
export class CampaignsModule {}
