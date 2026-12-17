'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Shield, UserPlus, Users } from 'lucide-react';
import { adminFetch, type AdminUser } from '@/lib/admin-auth';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'CONTENT_MANAGER';
  active: boolean;
  createdAt: string;
}

interface UsersAdminTabProps {
  currentUser: AdminUser;
  onNotice: (msg: string | null) => void;
}

export function UsersAdminTab({ currentUser, onNotice }: UsersAdminTabProps) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CONTENT_MANAGER' as 'ADMIN' | 'CONTENT_MANAGER',
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminFetch<ManagedUser[]>('/users');
      setUsers(list);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }, [onNotice]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    onNotice(null);
    try {
      const created = await adminFetch<ManagedUser>('/users', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setUsers((prev) => [...prev, created]);
      setForm({ name: '', email: '', password: '', role: 'CONTENT_MANAGER' });
      onNotice(`Usuário ${created.name} criado com sucesso!`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao criar usuário.');
    }
  }

  async function handleUpdate(id: string, patch: Partial<Pick<ManagedUser, 'role' | 'active'>>) {
    onNotice(null);
    try {
      const updated = await adminFetch<ManagedUser>(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      onNotice(`Usuário ${updated.name} atualizado.`);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Erro ao atualizar usuário.');
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-400">Carregando usuários...</p>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <Users className="w-6 h-6 text-indigo-400" />
        Gerenciamento de Usuários (ADMIN)
      </h2>

      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-800 bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <input
          required
          minLength={2}
          placeholder="Nome"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          required
          type="email"
          placeholder="E-mail"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          required
          type="password"
          minLength={6}
          placeholder="Senha (mín. 6)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <select
          value={form.role}
          onChange={(e) =>
            setForm({ ...form, role: e.target.value as 'ADMIN' | 'CONTENT_MANAGER' })
          }
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="CONTENT_MANAGER">Gestor de Conteúdo</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold text-white"
        >
          <UserPlus className="w-4 h-4" />
          Criar
        </button>
      </form>

      <div className="rounded-xl border border-slate-800 bg-slate-900 divide-y divide-slate-800">
        {users.map((u) => (
          <div
            key={u.id}
            className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
          >
            <div>
              <p className="font-semibold text-white flex items-center gap-2">
                {u.name}
                {u.id === currentUser.id && (
                  <span className="text-[10px] rounded-full bg-indigo-500/20 text-indigo-300 px-2 py-0.5">
                    Você
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-400">{u.email}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={u.role}
                  onChange={(e) =>
                    handleUpdate(u.id, {
                      role: e.target.value as 'ADMIN' | 'CONTENT_MANAGER',
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs"
                >
                  <option value="ADMIN">Administrador</option>
                  <option value="CONTENT_MANAGER">Gestor de Conteúdo</option>
                </select>
              </div>

              <button
                type="button"
                disabled={u.id === currentUser.id}
                onClick={() => handleUpdate(u.id, { active: !u.active })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${
                  u.active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25'
                }`}
              >
                {u.active ? 'Ativo' : 'Inativo'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
