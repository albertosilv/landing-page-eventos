import { Injectable, Logger } from '@nestjs/common';
import { withRetry } from '../../../common/resilience/retry.util';
import {
  TextGenerationPort,
  TextGenerationRequest,
  TextGenerationResult,
} from '../ports/ai-providers.port';

@Injectable()
export class FreeTextAiProvider implements TextGenerationPort {
  private readonly logger = new Logger(FreeTextAiProvider.name);

  async generate(request: TextGenerationRequest): Promise<TextGenerationResult> {
    const provider =
      request.provider ??
      ((process.env.AI_TEXT_PROVIDER as TextGenerationRequest['provider']) || 'mock');

    try {
      if (provider === 'gemini' && process.env.GEMINI_API_KEY) {
        return await this.callGeminiFree(request, process.env.GEMINI_API_KEY);
      }
      if (provider === 'groq' && process.env.GROQ_API_KEY) {
        return await this.callGroqFree(request, process.env.GROQ_API_KEY);
      }
      if (provider === 'ollama') {
        return await this.callOllamaLocal(request);
      }
    } catch (error) {
      this.logger.warn(
        `Provedor gratuito "${provider}" indisponível (${
          error instanceof Error ? error.message : String(error)
        }). Aplicando fallback gratuito Mock.`,
      );
    }

    return this.buildMockResponse(request);
  }

  private async callGeminiFree(
    request: TextGenerationRequest,
    apiKey: string,
  ): Promise<TextGenerationResult> {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const data = await withRetry(async () => {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: request.systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: request.userPrompt }] }],
          generationConfig: {
            temperature: 0.7,
            ...(request.jsonMode ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemini Free API HTTP ${res.status}`);
      }

      return (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
    });

    const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    if (!content) {
      throw new Error('Resposta vazia da Gemini Free API');
    }

    return {
      content,
      provider: `gemini-free:${model}`,
      inputTokens: data.usageMetadata?.promptTokenCount ?? this.estimateTokens(request.userPrompt),
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? this.estimateTokens(content),
      estimatedCostUsd: 0,
    };
  }

  private async callGroqFree(
    request: TextGenerationRequest,
    apiKey: string,
  ): Promise<TextGenerationResult> {
    const model = 'llama-3.3-70b-versatile';
    const data = await withRetry(async () => {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          ...(request.jsonMode ? { response_format: { type: 'json_object' } } : {}),
          messages: [
            { role: 'system', content: request.systemPrompt },
            { role: 'user', content: request.userPrompt },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`Groq Free API HTTP ${res.status}`);
      }

      return (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
    });

    const content = data.choices?.[0]?.message?.content?.trim() ?? '';
    if (!content) {
      throw new Error('Resposta vazia da Groq Free API');
    }

    return {
      content,
      provider: `groq-free:${model}`,
      inputTokens: data.usage?.prompt_tokens ?? this.estimateTokens(request.userPrompt),
      outputTokens: data.usage?.completion_tokens ?? this.estimateTokens(content),
      estimatedCostUsd: 0,
    };
  }

  private async callOllamaLocal(request: TextGenerationRequest): Promise<TextGenerationResult> {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'llama3.2';

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        ...(request.jsonMode ? { format: 'json' } : {}),
        messages: [
          { role: 'system', content: request.systemPrompt },
          { role: 'user', content: request.userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama Local HTTP ${res.status}`);
    }

    const data = (await res.json()) as { message?: { content?: string } };
    const content = data.message?.content?.trim() ?? '';
    if (!content) {
      throw new Error('Resposta vazia do Ollama');
    }

    return {
      content,
      provider: `ollama-local:${model}`,
      inputTokens: this.estimateTokens(request.systemPrompt + request.userPrompt),
      outputTokens: this.estimateTokens(content),
      estimatedCostUsd: 0,
    };
  }

  private buildMockResponse(request: TextGenerationRequest): TextGenerationResult {
    const content = request.jsonMode
      ? JSON.stringify({
          title: 'Semana Especial de Eventos Lumina',
          subtitle: 'Inovação, negócios e música reunidos em uma programação inesquecível.',
          summary:
            'Explore os principais encontros confirmados desta semana em nossa agenda oficial e garanta sua participação.',
          ctaText: 'Explorar programação',
          ctaUrl: '#eventos',
        })
      : 'Cinematic wide-angle live event stage photography, vibrant indigo, violet and warm amber spotlights, energetic audience silhouette, ultra clean editorial lighting, no text, no letters, no logos, no watermarks, 8k photographic depth of field.';

    return {
      content,
      provider: 'mock-free',
      inputTokens: this.estimateTokens(request.systemPrompt + request.userPrompt),
      outputTokens: this.estimateTokens(content),
      estimatedCostUsd: 0,
    };
  }

  private estimateTokens(text: string): number {
    return Math.max(1, Math.ceil(text.length / 4));
  }
}
