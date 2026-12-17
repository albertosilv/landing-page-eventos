'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  Pencil,
  Save,
  Sparkles,
  Wand2,
  XCircle,
} from 'lucide-react';
import { adminFetch, type AdminUser } from '@/lib/admin-auth';

interface CampaignItem {
  id: string;
  weekStart: string;
  weekEnd: string;
  title: string;
  subtitle: string;
  summary: string | null;
  ctaText: string;
  ctaUrl: string;
  imageUrlDesktop: string;
  promptUsed: string | null;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PUBLISHED' | 'REJECTED';
  isActiveHero: boolean;
  publishedAt: string | null;
  createdAt: string;
  approvedBy: { name: string; email: string } | null;
}

interface SchedulerConfig {
  enabled: boolean;
  cronExpression: string;
  requireApproval: boolean;
  textProvider: 'mock' | 'gemini' | 'groq' | 'ollama';
  imageProvider: 'mock' | 'pollinations' | 'huggingface';
}

interface AgentLogItem {
  id: string;
  agentName: string;
  provider: string;
  status: string;
  startedAt: string;
  durationMs: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  errorMessage: string | null;
}

interface AgentLogsResponse {
  logs: AgentLogItem[];
  totals: {
    executions: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
  };
}

interface CampaignsAdminTabProps {
  user: AdminUser;
  onNotice: (msg: string | null) => void;
}

export function CampaignsAdminTab({ user, onNotice }: CampaignsAdminTabProps) {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [scheduler, setScheduler] = useState<SchedulerConfig | null>(null);
  const [logsData, setLogsData] = useState<AgentLogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    title: '',
    subtitle: '',
    summary: '',
    ctaText: '',
    ctaUrl: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [campList, schedCfg, logsRes] = await Promise.all([
        adminFetch<CampaignItem[]>('/campaigns'),
        adminFetch<SchedulerConfig>('/campaigns/scheduler/config'),
        adminFetch<AgentLogsResponse>('/campaigns/agents/logs?limit=20'),
      ]);
      setCampaigns(campList);
      setScheduler(schedCfg);
      setLogsData(logsRes);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao carregar campanhas e agentes de IA.');
    } finally {
      setLoading(false);
    }
  }, [onNotice]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleGenerateNow() {
    setGenerating(true);
    onNotice(null);
    try {
      const created = await adminFetch<CampaignItem>('/campaigns/generate', { method: 'POST' });
      await loadAll();
      onNotice(
        created.isActiveHero
          ? `Campanha "${created.title}" gerada e publicada automaticamente na Hero Section!`
          : `Campanha "${created.title}" gerada! Revise abaixo e clique em "Aprovar e Publicar" para ativar na Hero Section.`,
      );
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao executar pipeline dos agentes de IA.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleApprove(id: string) {
    onNotice(null);
    try {
      const published = await adminFetch<CampaignItem>(`/campaigns/${id}/approve`, {
        method: 'POST',
      });
      await loadAll();
      onNotice(`Campanha "${published.title}" aprovada e publicada na Hero Section!`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao aprovar campanha.');
    }
  }

  async function handleReject(id: string) {
    onNotice(null);
    try {
      await adminFetch<CampaignItem>(`/campaigns/${id}/reject`, { method: 'POST' });
      await loadAll();
      onNotice('Campanha marcada como rejeitada.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao rejeitar campanha.');
    }
  }

  function startEditing(camp: CampaignItem) {
    setEditingId(camp.id);
    setEditDraft({
      title: camp.title,
      subtitle: camp.subtitle,
      summary: camp.summary ?? '',
      ctaText: camp.ctaText,
      ctaUrl: camp.ctaUrl,
    });
  }

  async function handleSaveEdit(e: FormEvent, id: string) {
    e.preventDefault();
    onNotice(null);
    try {
      await adminFetch(`/campaigns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(editDraft),
      });
      setEditingId(null);
      await loadAll();
      onNotice('Textos da campanha atualizados com sucesso!');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao atualizar campanha.');
    }
  }

  async function handleSaveScheduler(e: FormEvent) {
    e.preventDefault();
    if (!scheduler) return;
    setSavingConfig(true);
    onNotice(null);
    try {
      const updated = await adminFetch<SchedulerConfig>('/campaigns/scheduler/config', {
        method: 'PUT',
        body: JSON.stringify(scheduler),
      });
      setScheduler(updated);
      onNotice('Configuração de agendamento e provedores gratuitos salva!');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao salvar agendamento.');
    } finally {
      setSavingConfig(false);
    }
  }

  if (loading || !scheduler) {
    return <p className="text-sm text-slate-400">Carregando campanhas e agentes de IA...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-violet-400" />
            Campanhas Semanais & Agentes de IA (100% Grátis)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Pipeline: Eventos Semanais → Copywriter → AI Visual Designer → Publicações
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateNow}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white shadow-md"
        >
          <Wand2 className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Executando 4 agentes...' : 'Gerar Campanha Semanal Agora'}
        </button>
      </div>

      {/* Configuração de Agendamento e Provedores Gratuitos (RF50) */}
      {user.role === 'ADMIN' && (
        <form
          onSubmit={handleSaveScheduler}
          className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5"
        >
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Agendamento Semanal & Provedores Gratuitos
          </h3>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={scheduler.enabled}
                onChange={(e) => setScheduler({ ...scheduler, enabled: e.target.checked })}
              />
              Execução automática semanal habilitada (segunda-feira)
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={scheduler.requireApproval}
                onChange={(e) => setScheduler({ ...scheduler, requireApproval: e.target.checked })}
              />
              Exigir aprovação manual antes de publicar na Hero
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Expressão Cron (RF50)</label>
              <input
                value={scheduler.cronExpression}
                onChange={(e) => setScheduler({ ...scheduler, cronExpression: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Provedor de Texto (Grátis)</label>
              <select
                value={scheduler.textProvider}
                onChange={(e) =>
                  setScheduler({
                    ...scheduler,
                    textProvider: e.target.value as SchedulerConfig['textProvider'],
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="mock">Mock Gratuito (Offline / Instantâneo)</option>
                <option value="gemini">Google Gemini Free Tier (AI Studio)</option>
                <option value="groq">Groq Free Tier (Llama 3.3 70B)</option>
                <option value="ollama">Ollama Local (100% Offline)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Provedor de Imagem (Grátis)
              </label>
              <select
                value={scheduler.imageProvider}
                onChange={(e) =>
                  setScheduler({
                    ...scheduler,
                    imageProvider: e.target.value as SchedulerConfig['imageProvider'],
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="mock">Mock Gratuito (Curadoria Instantânea)</option>
                <option value="pollinations">Pollinations.ai (Flux — Grátis sem chave)</option>
                <option value="huggingface">Hugging Face Free (FLUX.1-schnell)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            {savingConfig ? 'Salvando...' : 'Salvar Configuração de IA'}
          </button>
        </form>
      )}

      {/* Histórico e Aprovação de Campanhas (RF48 / RF51) */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold">Campanhas Geradas & Histórico ({campaigns.length})</h3>
        <div className="grid grid-cols-1 gap-5">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Preview visual com imagem de fundo + texto HTML/CSS */}
              <div
                className="lg:col-span-5 relative min-h-[200px] bg-cover bg-center flex flex-col justify-end p-5"
                style={{ backgroundImage: `url(${camp.imageUrlDesktop})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
                <div className="relative z-10 space-y-1">
                  {camp.isActiveHero && (
                    <span className="inline-block rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold uppercase px-2.5 py-0.5 mb-1">
                      Ativa na Hero Section
                    </span>
                  )}
                  <p className="font-bold text-white text-lg leading-tight">{camp.title}</p>
                  <p className="text-xs text-slate-200 line-clamp-2">{camp.subtitle}</p>
                </div>
              </div>

              <div className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">
                      Semana: {new Date(camp.weekStart).toLocaleDateString('pt-BR')} a{' '}
                      {new Date(camp.weekEnd).toLocaleDateString('pt-BR')}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        camp.status === 'PUBLISHED'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : camp.status === 'REJECTED'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>

                  {camp.summary && <p className="text-sm text-slate-300">{camp.summary}</p>}
                  {camp.promptUsed && (
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      <strong>Prompt Visual:</strong> {camp.promptUsed}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800">
                  {!camp.isActiveHero && (
                    <button
                      type="button"
                      onClick={() => handleApprove(camp.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Aprovar e Publicar na Hero
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (editingId === camp.id ? setEditingId(null) : startEditing(camp))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {editingId === camp.id ? 'Cancelar Edição' : 'Editar Textos (RF51)'}
                  </button>
                  {camp.status !== 'REJECTED' && !camp.isActiveHero && (
                    <button
                      type="button"
                      onClick={() => handleReject(camp.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-300"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Rejeitar
                    </button>
                  )}
                </div>

                {editingId === camp.id && (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, camp.id)}
                    className="mt-3 pt-3 border-t border-slate-800 space-y-2.5"
                  >
                    <input
                      required
                      value={editDraft.title}
                      onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                      placeholder="Título da Hero"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      value={editDraft.subtitle}
                      onChange={(e) => setEditDraft({ ...editDraft, subtitle: e.target.value })}
                      placeholder="Subtítulo"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={editDraft.ctaText}
                        onChange={(e) => setEditDraft({ ...editDraft, ctaText: e.target.value })}
                        placeholder="Texto do botão CTA"
                        className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
                      />
                      <input
                        value={editDraft.ctaUrl}
                        onChange={(e) => setEditDraft({ ...editDraft, ctaUrl: e.target.value })}
                        placeholder="URL do CTA (ex: #eventos)"
                        className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Salvar Textos da Hero
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monitoramento dos Agentes & Consumo (RF49 / RNF12) */}
      {logsData && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            Monitoramento dos Agentes & Controle de Custos (RF49 / RNF12)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs text-slate-400">Execuções registradas</p>
              <p className="text-2xl font-bold mt-1">{logsData.totals.executions}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs text-slate-400">Tokens (Entrada / Saída)</p>
              <p className="text-2xl font-bold mt-1">
                {logsData.totals.inputTokens} / {logsData.totals.outputTokens}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs text-slate-400">Custo Acumulado (Provedores Gratuitos)</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">
                US$ {logsData.totals.estimatedCostUsd.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 divide-y divide-slate-800">
            {logsData.logs.length === 0 ? (
              <p className="p-4 text-sm text-slate-400">
                Nenhuma execução registrada ainda. Clique em &quot;Gerar Campanha Semanal Agora&quot;.
              </p>
            ) : (
              logsData.logs.map((log) => (
                <div key={log.id} className="p-3.5 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-violet-400" />
                      <span className="font-semibold text-white">{log.agentName}</span>
                      <span className="text-slate-400">({log.provider})</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400">
                      <span>{new Date(log.startedAt).toLocaleString('pt-BR')}</span>
                      <span>{log.durationMs}ms</span>
                      <span>{log.inputTokens + log.outputTokens} tokens</span>
                      <span
                        className={
                          log.status === 'SUCCESS'
                            ? 'text-emerald-400 font-semibold'
                            : 'text-rose-400 font-semibold'
                        }
                      >
                        {log.status}
                      </span>
                    </div>
                  </div>
                  {log.errorMessage && (
                    <p className="text-rose-300 text-[11px] pl-5">Erro: {log.errorMessage}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
