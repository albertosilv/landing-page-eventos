import { Calendar, Clock, MapPin } from 'lucide-react';

export function EventsPreviewSection() {
  return (
    <section id="eventos" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Agenda Dinâmica
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Próximos Eventos
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 text-xs font-medium text-indigo-700 w-fit">
            <Calendar className="w-3.5 h-3.5" />
            Sincronização Google Calendar (Etapa 2)
          </span>
        </div>

        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 sm:p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">
            Seção preparada para os cards sincronizados do Google Calendar
          </h3>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Na Etapa 2, esta área exibirá automaticamente os próximos eventos ordenados
            cronologicamente com filtros por categoria/período e modal de detalhamento.
          </p>
          <div className="flex flex-wrap justify-center gap-6 pt-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-500" />
              Atualização automática
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-500" />
              Cards nativos (sem iframe)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
