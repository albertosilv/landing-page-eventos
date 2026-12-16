'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, RefreshCw, Save, XCircle } from 'lucide-react';
import type { EventItem } from '@/lib/api';
import { adminFetch, type AdminUser } from '@/lib/admin-auth';

interface CalendarConfigState {
  enabled: boolean;
  useDemoMode: boolean;
  calendarId: string;
  publicCalendarUrl: string;
  hasApiKey: boolean;
  hasOAuthToken: boolean;
  lastSyncAt: string | null;
}

interface SyncSummary {
  totalFetched: number;
  created: number;
  updated: number;
  cancelled: number;
  mode: string;
  syncedAt: string;
}

interface CalendarAdminTabProps {
  user: AdminUser;
  onNotice: (msg: string | null) => void;
}

export function CalendarAdminTab({ user, onNotice }: CalendarAdminTabProps) {
  const [config, setConfig] = useState<CalendarConfigState | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [oauthInput, setOauthInput] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfg, evList] = await Promise.all([
        adminFetch<CalendarConfigState>('/events/admin/config'),
        adminFetch<EventItem[]>('/events/admin/all'),
      ]);
      setConfig(cfg);
      setEvents(evList);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao carregar dados do Google Calendar.');
    } finally {
      setLoading(false);
    }
  }, [onNotice]);

  useEffect(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  async function handleSaveConfig(e: FormEvent) {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    onNotice(null);

    try {
      const updated = await adminFetch<CalendarConfigState>('/events/admin/config', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: config.enabled,
          useDemoMode: config.useDemoMode,
          calendarId: config.calendarId,
          publicCalendarUrl: config.publicCalendarUrl,
          ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
          ...(oauthInput.trim() ? { oauthAccessToken: oauthInput.trim() } : {}),
        }),
      });
      setConfig(updated);
      setApiKeyInput('');
      setOauthInput('');
      onNotice('Configuração do Google Calendar salva com segurança!');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao salvar configuração.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSyncNow() {
    setSyncing(true);
    onNotice(null);
    try {
      const result = await adminFetch<SyncSummary>('/events/admin/sync', {
        method: 'POST',
      });
      await loadCalendarData();
      onNotice(
        `Sincronização concluída (${result.mode}): ${result.totalFetched} lidos, ${result.created} novos, ${result.updated} atualizados, ${result.cancelled} cancelados.`,
      );
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao sincronizar agenda.');
    } finally {
      setSyncing(false);
    }
  }

  if (loading || !config) {
    return <p className="text-sm text-slate-400">Carregando integração com Google Calendar...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-400" />
            Agenda & Google Calendar (RF44)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Última sincronização:{' '}
            {config.lastSyncAt
              ? new Date(config.lastSyncAt).toLocaleString('pt-BR')
              : 'Nunca sincronizado'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncNow}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Sincronizando...' : 'Sincronizar Agora'}
        </button>
      </div>

      {user.role === 'ADMIN' && (
        <form
          onSubmit={handleSaveConfig}
          className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                className="rounded border-slate-600"
              />
              Sincronização automática periódica (a cada 15 min)
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={config.useDemoMode}
                onChange={(e) => setConfig({ ...config, useDemoMode: e.target.checked })}
                className="rounded border-slate-600"
              />
              Modo Demonstração (eventos do cenário do PDF sem chave real)
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Google Calendar ID</label>
              <input
                value={config.calendarId}
                onChange={(e) => setConfig({ ...config, calendarId: e.target.value })}
                placeholder="ex: seu-calendario@group.calendar.google.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Link público da agenda (opcional — RF28)
              </label>
              <input
                value={config.publicCalendarUrl}
                onChange={(e) => setConfig({ ...config, publicCalendarUrl: e.target.value })}
                placeholder="https://calendar.google.com/calendar/..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Google API Key (agenda pública){' '}
                {config.hasApiKey && <span className="text-emerald-400">• configurada</span>}
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={config.hasApiKey ? '•••••••• (deixe vazio para manter)' : 'AIza...'}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                OAuth 2.0 Access Token (agenda privada){' '}
                {config.hasOAuthToken && <span className="text-emerald-400">• configurado</span>}
              </label>
              <input
                type="password"
                value={oauthInput}
                onChange={(e) => setOauthInput(e.target.value)}
                placeholder={config.hasOAuthToken ? '•••••••• (deixe vazio para manter)' : 'ya29...'}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Salvando...' : 'Salvar Configuração'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-bold">Eventos Persistidos no Banco ({events.length})</h3>
        {events.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
            Nenhum evento sincronizado ainda. Clique em <strong>Sincronizar Agora</strong> acima.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-900 divide-y divide-slate-800">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-white">{ev.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(ev.startAt).toLocaleString('pt-BR')} •{' '}
                    {ev.location ?? 'Local não informado'} • {ev.category ?? 'Evento'}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    ev.status === 'CONFIRMED'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {ev.status === 'CONFIRMED' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {ev.status === 'CONFIRMED' ? 'Confirmado' : 'Cancelado'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
