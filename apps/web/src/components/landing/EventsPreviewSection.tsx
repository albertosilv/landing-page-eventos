import { ArrowUpRight, Calendar, Clock, MapPin } from 'lucide-react';

const DEMO_EVENTS = [
  {
    id: 'demo-1',
    day: '24',
    month: 'MAI',
    category: 'Congresso',
    title: 'Congresso de Tecnologia e Inovação',
    time: '09:00 – 18:00',
    location: 'Centro de Convenções',
    description:
      'Palestras internacionais, trilhas de IA, painéis de pesquisa e networking entre empresas e universidades.',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'demo-2',
    day: '26',
    month: 'MAI',
    category: 'Feira',
    title: 'Feira de Negócios e Empreendedorismo',
    time: '10:00 – 20:00',
    location: 'Expo Center',
    description:
      'Exposição de startups, rodadas de investimento, mentorias ao vivo e vitrine de soluções B2B.',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'demo-3',
    day: '30',
    month: 'MAI',
    category: 'Festival',
    title: 'Festival de Música Lumina',
    time: '17:00 – 23:30',
    location: 'Arena Musical',
    description:
      'Line-up com artistas nacionais, dois palcos simultâneos, gastronomia autoral e cenografia imersiva.',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
  },
];

export function EventsPreviewSection() {
  return (
    <section id="eventos" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Agenda Dinâmica
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Próximos Eventos
            </h2>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-4 py-1.5 text-xs font-semibold text-indigo-700 w-fit">
            <Calendar className="w-3.5 h-3.5" />
            Prévia visual — Sincronização Google Calendar na Etapa 2
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {DEMO_EVENTS.map((event) => (
            <article
              key={event.id}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src={event.image}
                  alt={event.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 rounded-xl bg-white/95 backdrop-blur-sm px-3 py-1.5 text-center shadow-md">
                  <p className="text-lg font-extrabold text-slate-900 leading-none">{event.day}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mt-0.5">
                    {event.month}
                  </p>
                </div>
                <span className="absolute top-3 right-3 rounded-full bg-slate-950/75 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1">
                  {event.category}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {event.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {event.description}
                  </p>
                  <div className="pt-1 space-y-1.5 text-xs text-slate-500">
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {event.time}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {event.location}
                    </p>
                  </div>
                </div>

                <a
                  href="#contato"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 pt-2 border-t border-slate-100"
                >
                  Mais informações
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
