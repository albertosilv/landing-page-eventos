'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import type { EventItem } from '@/lib/api';

interface EventsSectionProps {
  initialEvents: EventItem[];
  categories: string[];
  publicCalendarUrl: string | null;
}

const DEFAULT_COVERS: Record<string, string> = {
  Congresso:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  Feira:
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
  Festival:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
  Corporativo:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
};

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80';

function formatDayAndMonth(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString('pt-BR', { day: '2-digit' });
  const month = date
    .toLocaleDateString('pt-BR', { month: 'short' })
    .replace('.', '')
    .toUpperCase();
  return { day, month };
}

function formatTimeRange(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const fmt = (d: Date) =>
    d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${fmt(start)} – ${fmt(end)}`;
}

function formatFullDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function EventsSection({
  initialEvents,
  categories,
  publicCalendarUrl,
}: EventsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [period, setPeriod] = useState<'all' | 'week' | 'month'>('all');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const allCategories = useMemo(
    () => ['Todas', ...categories.filter((c) => c !== 'Todas')],
    [categories],
  );

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const limitDate = new Date(now);
    if (period === 'week') limitDate.setDate(now.getDate() + 7);
    if (period === 'month') limitDate.setDate(now.getDate() + 30);

    return initialEvents
      .filter((event) => {
        if (selectedCategory !== 'Todas' && event.category !== selectedCategory) {
          return false;
        }
        if (period !== 'all') {
          const eventDate = new Date(event.startAt);
          if (eventDate > limitDate) return false;
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${event.title} ${event.description ?? ''} ${event.location ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  }, [initialEvents, selectedCategory, period, search]);

  return (
    <section id="eventos" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Programação Oficial
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Próximos Eventos
            </h2>
          </div>

          {publicCalendarUrl && (
            <a
              href={publicCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Ver agenda completa
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Filtros de categoria, período e busca (RF24) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-200/80">
          <div className="flex flex-wrap items-center gap-2">
            {allCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              aria-label="Filtrar por período"
              value={period}
              onChange={(e) => setPeriod(e.target.value as 'all' | 'week' | 'month')}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">Todos os períodos</option>
              <option value="week">Próximos 7 dias</option>
              <option value="month">Próximos 30 dias</option>
            </select>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar evento ou local..."
                className="w-full sm:w-56 rounded-xl border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center space-y-4">
            <Calendar className="w-8 h-8 text-indigo-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">
              {initialEvents.length === 0
                ? 'Novas datas em breve'
                : 'Nenhum evento encontrado para os filtros aplicados'}
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {initialEvents.length === 0
                ? 'Estamos preparando nossa próxima temporada de eventos. Quer produzir um congresso, feira ou festival conosco?'
                : 'Tente limpar a busca ou selecionar outra categoria ou período.'}
            </p>
            {initialEvents.length === 0 && (
              <a
                href="#contato"
                className="inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Falar com nossa equipe
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredEvents.map((event) => {
              const { day, month } = formatDayAndMonth(event.startAt);
              const cover =
                event.imageUrl ||
                (event.category ? DEFAULT_COVERS[event.category] : undefined) ||
                FALLBACK_COVER;

              return (
                <article
                  key={event.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(event)}
                    className="relative h-48 overflow-hidden bg-slate-900 text-left focus:outline-none"
                  >
                    <img
                      src={cover}
                      alt={event.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 rounded-xl bg-white/95 backdrop-blur-sm px-3 py-1.5 text-center shadow-md">
                      <p className="text-lg font-extrabold text-slate-900 leading-none">{day}</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mt-0.5">
                        {month}
                      </p>
                    </div>
                    {event.category && (
                      <span className="absolute top-3 right-3 rounded-full bg-slate-950/75 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1">
                        {event.category}
                      </span>
                    )}
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {event.title}
                      </h3>
                      {event.description && (
                        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      )}
                      <div className="pt-1 space-y-1.5 text-xs text-slate-500">
                        <p className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          {formatTimeRange(event.startAt, event.endAt)}
                        </p>
                        {event.location && (
                          <p className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate">{event.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Ver detalhes
                        <ArrowUpRight className="w-4 h-4" />
                      </button>

                      {event.externalLink && (
                        <a
                          href={event.externalLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                        >
                          Agenda
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Detalhamento do Evento (RF25) */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.title}
          onClick={() => setSelectedEvent(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full rounded-2xl bg-white overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="relative h-56 bg-slate-900">
              <img
                src={
                  selectedEvent.imageUrl ||
                  (selectedEvent.category ? DEFAULT_COVERS[selectedEvent.category] : undefined) ||
                  FALLBACK_COVER
                }
                alt={selectedEvent.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Fechar detalhes"
                className="absolute top-3 right-3 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white p-2"
              >
                <X className="w-5 h-5" />
              </button>
              {selectedEvent.category && (
                <span className="absolute bottom-3 left-4 rounded-full bg-indigo-600 text-white text-xs font-semibold px-3 py-1">
                  {selectedEvent.category}
                </span>
              )}
            </div>

            <div className="p-6 space-y-4">
              <h3 className="text-2xl font-bold text-slate-900">{selectedEvent.title}</h3>

              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-center gap-2 capitalize">
                  <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                  {formatFullDate(selectedEvent.startAt)}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                  {formatTimeRange(selectedEvent.startAt, selectedEvent.endAt)}
                </p>
                {selectedEvent.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                    {selectedEvent.location}
                  </p>
                )}
              </div>

              {selectedEvent.description && (
                <p className="text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
                  {selectedEvent.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Fechar
                </button>
                {selectedEvent.externalLink && (
                  <a
                    href={selectedEvent.externalLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-sm font-semibold text-white"
                  >
                    Abrir no Google Calendar
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
