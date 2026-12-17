'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { CalendarAdminTab } from './CalendarAdminTab';
import { CampaignsAdminTab } from './CampaignsAdminTab';
import { SocialAdminTab } from './SocialAdminTab';
import { UsersAdminTab } from './UsersAdminTab';
import type { CompanyData, GalleryData, LandingData, ServiceData } from '@/lib/api';
import {
  adminFetch,
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  type AdminUser,
} from '@/lib/admin-auth';

type Tab =
  | 'overview'
  | 'company'
  | 'calendar'
  | 'campaigns'
  | 'social'
  | 'services'
  | 'gallery'
  | 'leads'
  | 'users'
  | 'audit';

interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  eventType: string | null;
  message: string;
  status: string;
  createdAt: string;
}

interface AuditItem {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
  user: { name: string; email: string; role: string } | null;
}

export function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const [company, setCompany] = useState<CompanyData | null>(null);
  const [services, setServices] = useState<ServiceData[]>([]);
  const [gallery, setGallery] = useState<GalleryData[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [audits, setAudits] = useState<AuditItem[]>([]);

  // Formulários rápidos
  const [newService, setNewService] = useState({ title: '', description: '', icon: 'sparkles' });
  const [newPhoto, setNewPhoto] = useState({ title: '', caption: '', imageUrl: '' });

  const loadData = useCallback(async (currentUser: AdminUser) => {
    setLoading(true);
    try {
      const [landing, svcList, galList, leadList] = await Promise.all([
        adminFetch<LandingData>('/institutional/landing'),
        adminFetch<ServiceData[]>('/institutional/services'),
        adminFetch<GalleryData[]>('/institutional/gallery'),
        adminFetch<LeadItem[]>('/institutional/leads'),
      ]);

      setCompany(landing.company);
      setServices(svcList);
      setGallery(galList);
      setLeads(leadList);

      if (currentUser.role === 'ADMIN') {
        const auditList = await adminFetch<AuditItem[]>('/audit?limit=30');
        setAudits(auditList);
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        router.replace('/admin/login');
        return;
      }
      setNotice(err instanceof Error ? err.message : 'Erro ao carregar dados do painel.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    if (!token || !storedUser) {
      router.replace('/admin/login');
      return;
    }
    setUser(storedUser);
    void loadData(storedUser);
  }, [loadData, router]);

  function handleLogout() {
    clearStoredSession();
    router.push('/admin/login');
  }

  async function handleSaveCompany(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setNotice(null);
    try {
      await adminFetch('/institutional/company', {
        method: 'PUT',
        body: JSON.stringify({
          name: company.name,
          logoUrl: company.logoUrl,
          tagline: company.tagline,
          aboutText: company.aboutText,
          differentials: company.differentials,
          phone: company.phone,
          whatsapp: company.whatsapp,
          email: company.email,
          address: company.address,
          socialLinks: company.socialLinks,
          brandIdentity: company.brandIdentity,
        }),
      });
      setNotice('Dados institucionais e identidade visual atualizados com sucesso!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao salvar empresa.');
    }
  }

  async function handleCreateService(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      const created = await adminFetch<ServiceData>('/institutional/services', {
        method: 'POST',
        body: JSON.stringify({ ...newService, order: services.length + 1 }),
      });
      setServices((prev) => [...prev, created]);
      setNewService({ title: '', description: '', icon: 'sparkles' });
      setNotice('Serviço adicionado!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao adicionar serviço.');
    }
  }

  async function handleDeleteService(id: string) {
    try {
      await adminFetch(`/institutional/services/${id}`, { method: 'DELETE' });
      setServices((prev) => prev.filter((item) => item.id !== id));
      setNotice('Serviço removido.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao remover serviço.');
    }
  }

  async function handleCreatePhoto(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      const created = await adminFetch<GalleryData>('/institutional/gallery', {
        method: 'POST',
        body: JSON.stringify({ ...newPhoto, order: gallery.length + 1 }),
      });
      setGallery((prev) => [created, ...prev]);
      setNewPhoto({ title: '', caption: '', imageUrl: '' });
      setNotice('Foto adicionada à galeria!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao adicionar foto.');
    }
  }

  async function handleDeletePhoto(id: string) {
    try {
      await adminFetch(`/institutional/gallery/${id}`, { method: 'DELETE' });
      setGallery((prev) => prev.filter((item) => item.id !== id));
      setNotice('Foto removida da galeria.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao remover foto.');
    }
  }

  async function handleLeadStatus(id: string, status: string) {
    try {
      const updated = await adminFetch<LeadItem>(`/institutional/leads/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      setNotice('Status do orçamento atualizado.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao atualizar orçamento.');
    }
  }

  async function handleDeleteLead(id: string) {
    try {
      await adminFetch(`/institutional/leads/${id}`, { method: 'DELETE' });
      setLeads((prev) => prev.filter((l) => l.id !== id));
      setNotice('Dados pessoais do orçamento removidos (LGPD).');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Erro ao remover orçamento.');
    }
  }

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Carregando painel administrativo...
      </div>
    );
  }

  const navTabs: { id: Tab; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] = [
    { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'company', label: 'Empresa & Identidade', icon: Building2 },
    { id: 'calendar', label: 'Agenda (Calendar)', icon: Calendar },
    { id: 'campaigns', label: 'Campanhas & IA', icon: Sparkles },
    { id: 'social', label: 'Redes Sociais', icon: Share2 },
    { id: 'services', label: 'Serviços', icon: Briefcase },
    { id: 'gallery', label: 'Galeria', icon: ImageIcon },
    { id: 'leads', label: 'Orçamentos', icon: ClipboardList },
    { id: 'users', label: 'Usuários', icon: Users, adminOnly: true },
    { id: 'audit', label: 'Auditoria', icon: ShieldCheck, adminOnly: true },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <h1 className="font-bold text-lg text-white">Painel Admin</h1>
            <p className="text-xs text-slate-400 mt-0.5">{user.name}</p>
            <span className="inline-block mt-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              {user.role === 'ADMIN' ? 'Administrador' : 'Gestor de Conteúdo'}
            </span>
          </div>

          <nav className="space-y-1">
            {navTabs
              .filter((item) => !item.adminOnly || user.role === 'ADMIN')
              .map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setNotice(null);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800 pt-4">
          <Link
            href="/"
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Ver Landing Page
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/60"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-8 max-w-5xl w-full space-y-6">
        {notice && (
          <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
            {notice}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Visão Geral</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-xs text-slate-400">Serviços Cadastrados</p>
                <p className="text-3xl font-bold mt-1">{services.length}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-xs text-slate-400">Fotos na Galeria</p>
                <p className="text-3xl font-bold mt-1">{gallery.length}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-xs text-slate-400">Solicitações de Orçamento</p>
                <p className="text-3xl font-bold mt-1">{leads.length}</p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300 space-y-2">
              <p className="font-semibold text-white">Status dos módulos:</p>
              <p>✅ Etapa 1: Landing Page institucional, Auth/RBAC e CRUD administrativo.</p>
              <p>✅ Etapa 2: Integração e sincronização com Google Calendar (aba Agenda).</p>
              <p>✅ Etapa 3: Pipeline semanal de Agentes de IA gratuitos, aprovação e Hero dinâmica.</p>
              <p>✅ Etapa 4: Integrações YouTube Data API e Instagram Graph API com cache.</p>
            </div>
          </div>
        )}

        {tab === 'calendar' && <CalendarAdminTab user={user} onNotice={setNotice} />}
        {tab === 'campaigns' && <CampaignsAdminTab user={user} onNotice={setNotice} />}
        {tab === 'social' && <SocialAdminTab user={user} onNotice={setNotice} />}
        {tab === 'users' && user.role === 'ADMIN' && (
          <UsersAdminTab currentUser={user} onNotice={setNotice} />
        )}

        {tab === 'company' && company && (
          <form onSubmit={handleSaveCompany} className="space-y-5">
            <h2 className="text-2xl font-bold">Empresa & Identidade Visual</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nome da Empresa</label>
                <input
                  value={company.name}
                  onChange={(e) => setCompany({ ...company, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">E-mail de Contato</label>
                <input
                  value={company.email}
                  onChange={(e) => setCompany({ ...company, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Telefone</label>
                <input
                  value={company.phone}
                  onChange={(e) => setCompany({ ...company, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">WhatsApp (somente dígitos)</label>
                <input
                  value={company.whatsapp}
                  onChange={(e) => setCompany({ ...company, whatsapp: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Endereço</label>
              <input
                value={company.address}
                onChange={(e) => setCompany({ ...company, address: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Slogan / Tagline</label>
              <input
                value={company.tagline}
                onChange={(e) => setCompany({ ...company, tagline: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Sobre a Empresa</label>
              <textarea
                rows={4}
                value={company.aboutText}
                onChange={(e) => setCompany({ ...company, aboutText: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                URL do Logotipo da Empresa (RF01 / RF47)
              </label>
              <input
                value={company.logoUrl ?? ''}
                onChange={(e) => setCompany({ ...company, logoUrl: e.target.value || null })}
                placeholder="https://... (deixe vazio para usar ícone padrão)"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Diferenciais Competitivos — 1 por linha (RF03 / RF43)
              </label>
              <textarea
                rows={4}
                value={company.differentials.join('\n')}
                onChange={(e) =>
                  setCompany({
                    ...company,
                    differentials: e.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Cor Primária (RF47)</label>
                <input
                  type="color"
                  value={company.brandIdentity?.primaryColor ?? '#4f46e5'}
                  onChange={(e) =>
                    setCompany({
                      ...company,
                      brandIdentity: { ...company.brandIdentity, primaryColor: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-lg border border-slate-700 bg-slate-900 px-1 py-1"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Cor Secundária (RF47)</label>
                <input
                  type="color"
                  value={company.brandIdentity?.secondaryColor ?? '#9333ea'}
                  onChange={(e) =>
                    setCompany({
                      ...company,
                      brandIdentity: { ...company.brandIdentity, secondaryColor: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-lg border border-slate-700 bg-slate-900 px-1 py-1"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Tom de Voz da Marca</label>
                <input
                  value={company.brandIdentity?.toneOfVoice ?? ''}
                  onChange={(e) =>
                    setCompany({
                      ...company,
                      brandIdentity: { ...company.brandIdentity, toneOfVoice: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Diretrizes Visuais para Agentes de IA (RF47)
              </label>
              <textarea
                rows={3}
                value={company.brandIdentity?.visualGuidelines ?? ''}
                onChange={(e) =>
                  setCompany({
                    ...company,
                    brandIdentity: {
                      ...company.brandIdentity,
                      visualGuidelines: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Salvar Alterações
            </button>
          </form>
        )}

        {tab === 'services' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Serviços Oferecidos</h2>
            <form
              onSubmit={handleCreateService}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                required
                placeholder="Título do serviço"
                value={newService.title}
                onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Descrição resumida"
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </form>

            <div className="space-y-3">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-white">{svc.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{svc.description}</p>
                  </div>
                  {user.role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc.id)}
                      aria-label={`Excluir ${svc.title}`}
                      className="p-2 rounded-lg text-rose-400 hover:bg-rose-950"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'gallery' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Galeria de Eventos</h2>
            <form
              onSubmit={handleCreatePhoto}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Título da foto"
                value={newPhoto.title}
                onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                placeholder="Legenda (opcional)"
                value={newPhoto.caption}
                onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                required
                type="url"
                placeholder="URL da imagem"
                value={newPhoto.imageUrl}
                onChange={(e) => setNewPhoto({ ...newPhoto, imageUrl: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden"
                >
                  <img src={item.imageUrl} alt={item.title} className="w-full h-36 object-cover" />
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{item.title}</p>
                      {item.caption && (
                        <p className="text-xs text-slate-400 truncate">{item.caption}</p>
                      )}
                    </div>
                    {user.role === 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(item.id)}
                        aria-label={`Remover ${item.title}`}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'leads' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Solicitações de Orçamento</h2>
            {leads.length === 0 ? (
              <p className="text-sm text-slate-400">Nenhuma solicitação recebida ainda.</p>
            ) : (
              leads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">
                        {lead.name}{' '}
                        <span className="text-xs font-normal text-slate-400">({lead.email})</span>
                      </p>
                      <p className="text-xs text-slate-400">
                        {lead.eventType ?? 'Evento'} • {lead.phone ?? 'Sem telefone'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={lead.status}
                        onChange={(e) => handleLeadStatus(lead.id, e.target.value)}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs"
                      >
                        <option value="NEW">Novo</option>
                        <option value="IN_PROGRESS">Em atendimento</option>
                        <option value="COMPLETED">Concluído</option>
                        <option value="ARCHIVED">Arquivado</option>
                      </select>
                      {user.role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id)}
                          title="Excluir dados pessoais (LGPD)"
                          aria-label={`Excluir orçamento de ${lead.name}`}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-300">{lead.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'audit' && user.role === 'ADMIN' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Logs de Auditoria (RNF06)</h2>
            <div className="rounded-xl border border-slate-800 bg-slate-900 divide-y divide-slate-800">
              {audits.length === 0 ? (
                <p className="p-4 text-sm text-slate-400">Nenhum evento de auditoria registrado.</p>
              ) : (
                audits.map((log) => (
                  <div key={log.id} className="p-4 flex flex-wrap justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-indigo-300">{log.action}</span>{' '}
                      <span className="text-slate-400">
                        em {log.entity} {log.entityId ? `(${log.entityId})` : ''}
                      </span>
                      <p className="text-slate-500 mt-0.5">
                        Usuário: {log.user ? `${log.user.name} (${log.user.role})` : 'Sistema'}
                      </p>
                    </div>
                    <span className="text-slate-500">
                      {new Date(log.createdAt).toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
