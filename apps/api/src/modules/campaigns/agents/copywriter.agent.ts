import { Inject, Injectable } from '@nestjs/common';
import {
  TEXT_AI_PORT,
  TextGenerationPort,
  TextGenerationRequest,
} from '../ports/ai-providers.port';
import { SelectedWeeklyEvent } from './weekly-events.agent';

export interface CopywriterOutput {
  title: string;
  subtitle: string;
  summary: string;
  ctaText: string;
  ctaUrl: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
}

@Injectable()
export class CopywriterAgent {
  constructor(
    @Inject(TEXT_AI_PORT)
    private readonly textAi: TextGenerationPort,
  ) {}

  async run(input: {
    companyName: string;
    toneOfVoice: string;
    events: SelectedWeeklyEvent[];
    textProvider?: TextGenerationRequest['provider'];
  }): Promise<CopywriterOutput> {
    const eventsSummary =
      input.events.length > 0
        ? input.events
            .map(
              (ev) =>
                `- ${ev.title} (${ev.category}) | Data: ${new Date(ev.startAt).toLocaleDateString('pt-BR')} | Local: ${ev.location ?? 'A confirmar'}`,
            )
            .join('\n')
        : 'Nenhum evento específico listado — crie uma chamada institucional convidativa para a programação da semana.';

    const systemPrompt = [
      `Você é o Copywriter oficial da empresa "${input.companyName}".`,
      `Tom de voz: ${input.toneOfVoice}.`,
      'REGRA CRÍTICA: Nunca invente datas, horários, locais, atrações ou participantes que não estejam na lista fornecida.',
      'Responda estritamente em JSON válido com as chaves: title, subtitle, summary, ctaText, ctaUrl.',
      'Mantenha title curto (até 55 caracteres), subtitle impactante (até 110 caracteres) e ctaUrl como "#eventos".',
    ].join(' ');

    const userPrompt = `Crie a chamada publicitária para a Hero Section da semana com base nestes eventos:\n${eventsSummary}`;

    const aiResult = await this.textAi.generate({
      systemPrompt,
      userPrompt,
      provider: input.textProvider,
      jsonMode: true,
    });

    const parsed = this.parseCopyJson(aiResult.content, input.companyName, input.events);

    return {
      ...parsed,
      provider: aiResult.provider,
      inputTokens: aiResult.inputTokens,
      outputTokens: aiResult.outputTokens,
      estimatedCostUsd: aiResult.estimatedCostUsd,
    };
  }

  private parseCopyJson(
    raw: string,
    companyName: string,
    events: SelectedWeeklyEvent[],
  ): { title: string; subtitle: string; summary: string; ctaText: string; ctaUrl: string } {
    try {
      const clean = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const obj = JSON.parse(clean) as Partial<CopywriterOutput>;
      if (obj.title && obj.subtitle) {
        return {
          title: obj.title.slice(0, 90),
          subtitle: obj.subtitle.slice(0, 180),
          summary:
            obj.summary?.slice(0, 280) ??
            'Confira a programação oficial da semana e participe dos nossos eventos.',
          ctaText: obj.ctaText?.slice(0, 40) ?? 'Confira a programação',
          ctaUrl: obj.ctaUrl || '#eventos',
        };
      }
    } catch {
      // Fallback determinístico baseado nos eventos reais
    }

    const highlights = events
      .slice(0, 3)
      .map((e) => e.title)
      .join(', ');

    return {
      title: `Semana de Eventos ${companyName}`,
      subtitle:
        events.length > 0
          ? `Destaques confirmados: ${highlights}.`
          : 'Grandes encontros e experiências inesquecíveis esperam por você!',
      summary:
        events.length > 0
          ? `Programação atualizada com ${events.length} evento(s) confirmado(s) na agenda oficial.`
          : 'Acompanhe nossa agenda dinâmica e solicite um orçamento para seu próximo evento.',
      ctaText: 'Confira a programação',
      ctaUrl: '#eventos',
    };
  }
}
