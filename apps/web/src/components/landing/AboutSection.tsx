import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface AboutSectionProps {
  company: CompanyData;
}

export function AboutSection({ company }: AboutSectionProps) {
  return (
    <section id="sobre" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            <Sparkles className="w-3.5 h-3.5" />
            Sobre a {company.name}
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 tracking-tight leading-tight">
            {company.tagline}
          </h2>

          <p className="text-slate-600 leading-relaxed text-base sm:text-lg">{company.aboutText}</p>

          {company.differentials.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {company.differentials.map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700 leading-snug">{item}</span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2">
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-semibold text-sm px-6 py-3.5 shadow-sm transition-colors"
            >
              Falar com um produtor →
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 overflow-hidden rounded-3xl shadow-xl border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80"
                alt={`Palco principal produzido pela ${company.name}`}
                className="w-full h-[300px] sm:h-[340px] object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-7 overflow-hidden rounded-2xl shadow-md border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"
                alt="Área de networking e exposições"
                className="w-full h-40 object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 text-white flex flex-col justify-between shadow-lg">
              <Award className="w-7 h-7 text-amber-300" />
              <div>
                <p className="text-3xl font-extrabold leading-none">10+ anos</p>
                <p className="text-xs text-indigo-100 mt-1.5 leading-snug">
                  De excelência em produção técnica e cenografia
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
