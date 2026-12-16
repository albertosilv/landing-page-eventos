import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import type { HeroCampaignData } from '@/lib/api';

interface HeroSectionProps {
  hero: HeroCampaignData;
}

const HIGHLIGHTS = [
  { value: '+320', label: 'Eventos produzidos' },
  { value: '+180k', label: 'Participantes impactados' },
  { value: '99%', label: 'Índice de satisfação' },
  { value: '360°', label: 'Produção & Cenografia' },
];

export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-slate-950 text-white min-h-[660px] flex flex-col justify-between"
    >
      {/* Imagem de fundo sem textos incorporados — textos renderizados via HTML/CSS */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url(${hero.imageUrlDesktop})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-indigo-950/55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/30"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-32 sm:pb-20 w-full flex-1 flex items-center">
        <div className="max-w-3xl space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 backdrop-blur-md border border-indigo-400/30 px-4 py-1.5 text-xs sm:text-sm font-medium text-indigo-200">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Campanha Semanal Inteligente</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.06]">
            {hero.title}
          </h1>

          <p className="text-lg sm:text-2xl text-indigo-100/90 font-medium leading-relaxed max-w-2xl">
            {hero.subtitle}
          </p>

          {hero.summary && (
            <p className="text-sm sm:text-base text-slate-300/90 max-w-xl leading-relaxed">
              {hero.summary}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href={hero.ctaUrl || '#eventos'}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 px-7 py-4 text-sm sm:text-base font-semibold text-white shadow-xl shadow-indigo-950/60 transition-all"
            >
              <Calendar className="w-4 h-4" />
              {hero.ctaText || 'Confira a programação'}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 backdrop-blur-md px-7 py-4 text-sm sm:text-base font-semibold text-white transition-all"
            >
              Solicitar Orçamento
            </a>
          </div>
        </div>
      </div>

      {/* Barra de credibilidade na base da Hero */}
      <div className="relative z-10 border-t border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                {item.value}
              </span>
              <span className="text-xs sm:text-sm text-slate-400 mt-0.5">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
