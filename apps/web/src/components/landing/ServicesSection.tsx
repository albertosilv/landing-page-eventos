import {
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

const ICON_MAP: Record<string, LucideIcon> = {
  presentation: Presentation,
  building: Building2,
  music: Music,
  briefcase: Briefcase,
  sparkles: Sparkles,
  calendar: CalendarCheck,
};

export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section id="servicos" className="py-20 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Nossos Serviços
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Soluções completas para cada formato de evento
          </h2>
          <p className="text-slate-600 text-base">
            Do planejamento estratégico à execução técnica no dia do evento, cuidamos de cada detalhe.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const Icon = ICON_MAP[service.icon.toLowerCase()] ?? Sparkles;
            return (
              <article
                key={service.id}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
