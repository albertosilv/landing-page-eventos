import { Inject, Injectable } from '@nestjs/common';
import {
  IMAGE_AI_PORT,
  IMAGE_STORAGE_PORT,
  ImageGenerationPort,
  ImageGenerationRequest,
  ImageStoragePort,
  TEXT_AI_PORT,
  TextGenerationPort,
  TextGenerationRequest,
} from '../ports/ai-providers.port';
import { SelectedWeeklyEvent } from './weekly-events.agent';

export interface VisualDesignerOutput {
  imageUrlDesktop: string;
  promptUsed: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
}

@Injectable()
export class VisualDesignerAgent {
  constructor(
    @Inject(TEXT_AI_PORT)
    private readonly textAi: TextGenerationPort,
    @Inject(IMAGE_AI_PORT)
    private readonly imageAi: ImageGenerationPort,
    @Inject(IMAGE_STORAGE_PORT)
    private readonly storage: ImageStoragePort,
  ) {}

  async run(input: {
    campaignTitle: string;
    events: SelectedWeeklyEvent[];
    visualGuidelines: string;
    primaryColor: string;
    textProvider?: TextGenerationRequest['provider'];
    imageProvider?: ImageGenerationRequest['provider'];
  }): Promise<VisualDesignerOutput> {
    const categories = Array.from(new Set(input.events.map((e) => e.category))).join(', ') || 'eventos ao vivo';

    const promptResult = await this.textAi.generate({
      systemPrompt:
        'You are an Art Director creating a single English image generation prompt for a website Hero Section background. CRITICAL: The image MUST NOT contain any text, words, letters, dates, or logos. Focus on atmospheric stage lighting, depth of field, and modern event photography.',
      userPrompt: `Campaign theme: "${input.campaignTitle}". Event categories: ${categories}. Brand guidelines: ${input.visualGuidelines}. Accent color: ${input.primaryColor}. Return only the image prompt in 1-2 concise sentences.`,
      provider: input.textProvider,
      jsonMode: false,
    });

    const imagePrompt = `${promptResult.content.trim()} — wide hero banner photography, clean negative space on the left for HTML overlay, strictly no text, no typography, no watermark.`;

    const generatedImage = await this.imageAi.generate({
      prompt: imagePrompt,
      aspectRatio: '16:9',
      provider: input.imageProvider,
    });

    const filename = `hero-${Date.now()}`;
    const storedUrl = await this.storage.saveImage({
      filename,
      buffer: generatedImage.imageBuffer,
      externalUrl: generatedImage.externalUrl,
      mimeType: generatedImage.mimeType,
    });

    return {
      imageUrlDesktop: storedUrl,
      promptUsed: imagePrompt,
      provider: `${promptResult.provider} + ${generatedImage.provider}`,
      inputTokens: promptResult.inputTokens,
      outputTokens: promptResult.outputTokens,
      estimatedCostUsd: promptResult.estimatedCostUsd + generatedImage.estimatedCostUsd,
    };
  }
}
