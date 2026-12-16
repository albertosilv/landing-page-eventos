import Link from 'next/link';
import { Calendar, Sparkles, Youtube, Instagram, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-3xl w-full text-center space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-4 py-1.5 text-sm font-medium text-indigo-300">
          <Sparkles className="w-4 h-4" />
          Etapa 0 concluída — Fundação do Monorepo
        </span>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Landing Page Inteligente para Empresa de Eventos
        </h1>

        <p className="text-slate-300 text-lg leading-relaxed">
          Base full-stack configurada com Next.js, NestJS, Prisma/PostgreSQL e arquitetura preparada
          para Google Calendar, Agentes de IA 100% gratuitos, YouTube e Instagram.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-left">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold text-sm">Agenda Dinâmica</h2>
              <p className="text-xs text-slate-400">
                Sincronização via Google Calendar API com cards e filtros.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-violet-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold text-sm">Agentes de IA Gratuitos</h2>
              <p className="text-xs text-slate-400">
                Pipeline semanal para gerar textos e arte de fundo da Hero Section.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex items-start gap-3">
            <Youtube className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold text-sm">YouTube & Instagram</h2>
              <p className="text-xs text-slate-400">
                Feeds sociais em cache com resiliência a falhas externas.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold text-sm">Painel Administrativo</h2>
              <p className="text-xs text-slate-400">
                RBAC, aprovação de campanhas, auditoria e monitoramento.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/admin"
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-medium transition-colors"
          >
            Acessar Painel Admin (Etapa 1)
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Instagram className="w-4 h-4" />
            Pronto para iniciar a Etapa 1
          </span>
        </div>
      </div>
    </main>
  );
}
