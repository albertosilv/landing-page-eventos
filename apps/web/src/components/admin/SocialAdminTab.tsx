'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Instagram, RefreshCw, Save, Youtube } from 'lucide-react';
import { adminFetch, type AdminUser } from '@/lib/admin-auth';

interface SocialConfigsState {
  youtube: {
    enabled: boolean;
    useDemoMode: boolean;
    channelId: string;
    channelUrl: string;
    itemsLimit: number;
    hasApiKey: boolean;
    lastSyncAt: string | null;
  };
  instagram: {
    enabled: boolean;
    useDemoMode: boolean;
    accountId: string;
    profileUrl: string;
    itemsLimit: number;
    hasAccessToken: boolean;
    lastSyncAt: string | null;
  };
}

interface SocialAdminTabProps {
  user: AdminUser;
  onNotice: (msg: string | null) => void;
}

export function SocialAdminTab({ user, onNotice }: SocialAdminTabProps) {
  const [configs, setConfigs] = useState<SocialConfigsState | null>(null);
  const [ytApiKey, setYtApiKey] = useState('');
  const [igToken, setIgToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<'youtube' | 'instagram' | null>(null);

  const loadConfigs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<SocialConfigsState>('/social/admin/config');
      setConfigs(data);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao carregar configurações sociais.');
    } finally {
      setLoading(false);
    }
  }, [onNotice]);

  useEffect(() => {
    void loadConfigs();
  }, [loadConfigs]);

  async function handleSaveYouTube(e: FormEvent) {
    e.preventDefault();
    if (!configs) return;
    onNotice(null);
    try {
      const updated = await adminFetch<SocialConfigsState['youtube']>('/social/admin/youtube', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: configs.youtube.enabled,
          useDemoMode: configs.youtube.useDemoMode,
          channelId: configs.youtube.channelId,
          channelUrl: configs.youtube.channelUrl,
          itemsLimit: Number(configs.youtube.itemsLimit),
          ...(ytApiKey.trim() ? { apiKey: ytApiKey.trim() } : {}),
        }),
      });
      setConfigs({ ...configs, youtube: updated });
      setYtApiKey('');
      onNotice('Configuração do YouTube salva com sucesso!');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao salvar YouTube.');
    }
  }

  async function handleSaveInstagram(e: FormEvent) {
    e.preventDefault();
    if (!configs) return;
    onNotice(null);
    try {
      const updated = await adminFetch<SocialConfigsState['instagram']>('/social/admin/instagram', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: configs.instagram.enabled,
          useDemoMode: configs.instagram.useDemoMode,
          accountId: configs.instagram.accountId,
          profileUrl: configs.instagram.profileUrl,
          itemsLimit: Number(configs.instagram.itemsLimit),
          ...(igToken.trim() ? { accessToken: igToken.trim() } : {}),
        }),
      });
      setConfigs({ ...configs, instagram: updated });
      setIgToken('');
      onNotice('Configuração do Instagram salva com sucesso!');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao salvar Instagram.');
    }
  }

  async function handleSync(provider: 'youtube' | 'instagram') {
    setSyncing(provider);
    onNotice(null);
    try {
      const res = await adminFetch<{ provider: string; syncedCount: number }>(
        `/social/admin/sync/${provider}`,
        { method: 'POST' },
      );
      await loadConfigs();
      onNotice(
        `Sincronização de ${res.provider} concluída: ${res.syncedCount} item(ns) armazenado(s) em cache.`,
      );
    } catch (err) {
      onNotice(err instanceof Error ? err.message : `Erro ao sincronizar ${provider}.`);
    } finally {
      setSyncing(null);
    }
  }

  if (loading || !configs) {
    return <p className="text-sm text-slate-400">Carregando integrações com redes sociais...</p>;
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Redes Sociais — YouTube & Instagram (RF45 / RF46)</h2>

      {/* YouTube Card */}
      <form
        onSubmit={handleSaveYouTube}
        className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Youtube className="w-5 h-5 text-rose-500" />
              YouTube Data API v3
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Última sincronização:{' '}
              {configs.youtube.lastSyncAt
                ? new Date(configs.youtube.lastSyncAt).toLocaleString('pt-BR')
                : 'Nunca sincronizado'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSync('youtube')}
            disabled={syncing === 'youtube'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing === 'youtube' ? 'animate-spin' : ''}`} />
            {syncing === 'youtube' ? 'Sincronizando...' : 'Sincronizar YouTube'}
          </button>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-slate-200">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={configs.youtube.enabled}
              onChange={(e) =>
                setConfigs({ ...configs, youtube: { ...configs.youtube, enabled: e.target.checked } })
              }
            />
            Atualização periódica ativa
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={configs.youtube.useDemoMode}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  youtube: { ...configs.youtube, useDemoMode: e.target.checked },
                })
              }
            />
            Modo Demonstração (sem chave real)
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Channel ID</label>
            <input
              value={configs.youtube.channelId}
              onChange={(e) =>
                setConfigs({ ...configs, youtube: { ...configs.youtube, channelId: e.target.value } })
              }
              placeholder="UCxxxxxxxxxxxxxx"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">URL do Canal Oficial</label>
            <input
              value={configs.youtube.channelUrl}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  youtube: { ...configs.youtube, channelUrl: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              YouTube API Key{' '}
              {configs.youtube.hasApiKey && <span className="text-emerald-400">• configurada</span>}
            </label>
            <input
              type="password"
              value={ytApiKey}
              onChange={(e) => setYtApiKey(e.target.value)}
              placeholder={configs.youtube.hasApiKey ? '•••••••• (manter atual)' : 'AIza...'}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Quantidade de vídeos exibidos (RF35)
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={configs.youtube.itemsLimit}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  youtube: { ...configs.youtube, itemsLimit: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {user.role === 'ADMIN' && (
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            Salvar YouTube
          </button>
        )}
      </form>

      {/* Instagram Card */}
      <form
        onSubmit={handleSaveInstagram}
        className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Instagram className="w-5 h-5 text-pink-500" />
              Instagram Graph API
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Última sincronização:{' '}
              {configs.instagram.lastSyncAt
                ? new Date(configs.instagram.lastSyncAt).toLocaleString('pt-BR')
                : 'Nunca sincronizado'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSync('instagram')}
            disabled={syncing === 'instagram'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing === 'instagram' ? 'animate-spin' : ''}`} />
            {syncing === 'instagram' ? 'Sincronizando...' : 'Sincronizar Instagram'}
          </button>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-slate-200">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={configs.instagram.enabled}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  instagram: { ...configs.instagram, enabled: e.target.checked },
                })
              }
            />
            Atualização periódica ativa
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={configs.instagram.useDemoMode}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  instagram: { ...configs.instagram, useDemoMode: e.target.checked },
                })
              }
            />
            Modo Demonstração (sem token Meta)
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Instagram Business Account ID
            </label>
            <input
              value={configs.instagram.accountId}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  instagram: { ...configs.instagram, accountId: e.target.value },
                })
              }
              placeholder="17841400000000000"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">URL do Perfil Oficial</label>
            <input
              value={configs.instagram.profileUrl}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  instagram: { ...configs.instagram, profileUrl: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Meta Access Token{' '}
              {configs.instagram.hasAccessToken && (
                <span className="text-emerald-400">• configurado</span>
              )}
            </label>
            <input
              type="password"
              value={igToken}
              onChange={(e) => setIgToken(e.target.value)}
              placeholder={configs.instagram.hasAccessToken ? '•••••••• (manter atual)' : 'EAAG...'}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Quantidade de publicações exibidas (RF41)
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={configs.instagram.itemsLimit}
              onChange={(e) =>
                setConfigs({
                  ...configs,
                  instagram: { ...configs.instagram, itemsLimit: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {user.role === 'ADMIN' && (
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            Salvar Instagram
          </button>
        )}
      </form>
    </div>
  );
}
