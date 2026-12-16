import Link from 'next/link';

export default function AdminPlaceholderPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">Painel Administrativo</h1>
        <p className="text-sm text-slate-400">
          O módulo de autenticação (RBAC) e gestão institucional será construído na Etapa 1.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium transition-colors"
        >
          Voltar para a Landing Page
        </Link>
      </div>
    </main>
  );
}
