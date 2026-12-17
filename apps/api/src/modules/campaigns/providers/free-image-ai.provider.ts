import { Injectable, Logger } from '@nestjs/common';
import {
  ImageGenerationPort,
  ImageGenerationRequest,
  ImageGenerationResult,
} from '../ports/ai-providers.port';

const CURATED_FREE_STAGE_BACKDROPS = [
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=80',
];

@Injectable()
export class FreeImageAiProvider implements ImageGenerationPort {
  private readonly logger = new Logger(FreeImageAiProvider.name);

  async generate(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const provider =
      request.provider ??
      ((process.env.AI_IMAGE_PROVIDER as ImageGenerationRequest['provider']) || 'mock');

    const safePrompt = `${request.prompt}, strictly no text, no words, no letters, no typography, no watermark`;

    try {
      if (provider === 'pollinations') {
        return await this.callPollinationsFree(safePrompt, request.aspectRatio ?? '16:9');
      }
      if (provider === 'huggingface' && process.env.HUGGINGFACE_API_KEY) {
        return await this.callHuggingFaceFree(safePrompt, process.env.HUGGINGFACE_API_KEY);
      }
    } catch (error) {
      this.logger.warn(
        `Provedor de imagem gratuito "${provider}" indisponível (${
          error instanceof Error ? error.message : String(error)
        }). Aplicando fallback gratuito Mock.`,
      );
    }

    const index = Math.floor(Math.random() * CURATED_FREE_STAGE_BACKDROPS.length);
    return {
      externalUrl: CURATED_FREE_STAGE_BACKDROPS[index],
      mimeType: 'image/jpeg',
      provider: 'mock-free-backdrop',
      estimatedCostUsd: 0,
    };
  }

  private async callPollinationsFree(
    prompt: string,
    aspectRatio: '16:9' | '4:5',
  ): Promise<ImageGenerationResult> {
    const width = aspectRatio === '4:5' ? 800 : 1280;
    const height = aspectRatio === '4:5' ? 1000 : 720;
    const seed = Math.floor(Math.random() * 100000);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Pollinations HTTP ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length < 1024) {
        throw new Error('Imagem retornada pela Pollinations é inválida');
      }

      return {
        imageBuffer: buffer,
        mimeType: response.headers.get('content-type') || 'image/jpeg',
        provider: 'pollinations-free:flux',
        estimatedCostUsd: 0,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  private async callHuggingFaceFree(
    prompt: string,
    apiKey: string,
  ): Promise<ImageGenerationResult> {
    const model = 'black-forest-labs/FLUX.1-schnell';
    const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: prompt }),
    });

    if (!response.ok) {
      throw new Error(`HuggingFace Free HTTP ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return {
      imageBuffer: Buffer.from(arrayBuffer),
      mimeType: response.headers.get('content-type') || 'image/jpeg',
      provider: `huggingface-free:${model}`,
      estimatedCostUsd: 0,
    };
  }
}
