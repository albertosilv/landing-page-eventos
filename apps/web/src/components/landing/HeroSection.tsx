import { ArrowRight, Sparkles } from 'lucide-react';
import type { HeroCampaignData } from '@/lib/api';

interface HeroSectionProps {
  hero: HeroCampaignData;
}

export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-slate-950 text-white min-h-[540px] flex items-center"
    >
      {/* Imagem de fundo sem textos incorporados — textos renderizados via HTML/CSS */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url(${hero.imageUrlDesktop})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/75 to-slate-950/40"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 w-full">
        <div className="max-w-2xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-medium text-indigo-200">
            <Sparkles className="w-4 h-4 text-violet-300" />
            Campanha Semanal Inteligente
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            {hero.title}
          </h1>

          <p className="text-lg sm:text-xl text-slate-200 leading-relaxed">{hero.subtitle}</p>

          {hero.summary && <p className="text-sm sm:text-base text-slate-300">{hero.summary}</p>}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href={hero.ctaUrl || '#eventos'}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all"
            >
              {hero.ctaText || 'Confira a programação'}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-base font-semibold text-white transition-all"
            >
              Fale Conosco
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
