import { CheckCircle2 } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface AboutSectionProps {
  company: CompanyData;
}

export function AboutSection({ company }: AboutSectionProps) {
  return (
    <section id="sobre" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Sobre a Empresa
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {company.tagline}
            </h2>
          </div>

          <p className="text-slate-600 leading-relaxed text-base">{company.aboutText}</p>

          {company.differentials.length > 0 && (
            <ul className="space-y-3 pt-2">
              {company.differentials.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2">
            <a
              href="#contato"
              className="inline-flex items-center rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm px-5 py-2.5 transition-colors"
            >
              Converse com nossa equipe →
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl shadow-xl border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80"
              alt={`Bastidores de eventos produzidos por ${company.name}`}
              className="w-full h-[380px] object-cover"
              loading="lazy"
            />
          </div>
          <div className="hidden sm:block absolute -bottom-5 -left-5 rounded-2xl bg-slate-900 text-white px-6 py-4 shadow-xl">
            <p className="text-2xl font-extrabold text-indigo-400">+250</p>
            <p className="text-xs text-slate-300">Eventos realizados com excelência</p>
          </div>
        </div>
      </div>
    </section>
  );
}
