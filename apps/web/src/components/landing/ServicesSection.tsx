import {
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarCheck,
  Music,
  Presentation,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceData } from '@/lib/api';

interface ServicesSectionProps {
  services: ServiceData[];
}

const ICON_MAP: Record<string, { icon: LucideIcon; color: string }> = {
  presentation: { icon: Presentation, color: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600' },
  building: { icon: Building2, color: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600' },
  music: { icon: Music, color: 'bg-fuchsia-50 text-fuchsia-600 group-hover:bg-fuchsia-600' },
  briefcase: { icon: Briefcase, color: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600' },
  sparkles: { icon: Sparkles, color: 'bg-amber-50 text-amber-600 group-hover:bg-amber-500' },
  calendar: { icon: CalendarCheck, color: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600' },
};

export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section id="servicos" className="py-24 bg-slate-50 border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              O que fazemos
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Soluções sob medida para cada formato de evento
            </h2>
          </div>
          <p className="text-slate-600 text-sm sm:text-base max-w-md">
            Da concepção criativa à operação no dia D, nossa equipe cuida de cada detalhe técnico e
            experiencial.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const preset = ICON_MAP[service.icon.toLowerCase()] ?? ICON_MAP.sparkles;
            const Icon = preset.icon;

            return (
              <article
                key={service.id}
                className="group rounded-2xl bg-white border border-slate-200/90 p-7 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 hover:-translate-y-1 hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center transition-colors group-hover:text-white ${preset.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-slate-900">{service.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                  </div>
                </div>

                <a
                  href="#contato"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 group-hover:text-indigo-700"
                >
                  Solicitar proposta
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
