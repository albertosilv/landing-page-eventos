'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Instagram, Menu, Sparkles, X, Youtube } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface HeaderProps {
  company: CompanyData;
}

const NAV_ITEMS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Próximos Eventos', href: '#eventos' },
  { label: 'Galeria', href: '#galeria' },
  { label: 'Contato', href: '#contato' },
];

export function Header({ company }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="#inicio" className="flex items-center gap-3 group">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={`Logotipo ${company.name}`}
              className="h-10 w-10 rounded-xl object-cover border border-white/15 shadow-md"
            />
          ) : (
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-fuchsia-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
          )}
          <div className="flex flex-col leading-none">
            <span className="font-bold text-white tracking-tight text-lg">{company.name}</span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-indigo-300/80 mt-0.5">
              Experiências ao vivo
            </span>
          </div>
        </Link>

        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          {company.socialLinks?.youtube && (
            <a
              href={company.socialLinks.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube oficial"
              className="p-2.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
            >
              <Youtube className="w-4 h-4" />
            </a>
          )}
          {company.socialLinks?.instagram && (
            <a
              href={company.socialLinks.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram oficial"
              className="p-2.5 rounded-lg text-slate-400 hover:text-pink-400 hover:bg-white/5 transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
          )}
          <a
            href="#contato"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 text-white text-sm font-semibold px-5 py-2.5 shadow-lg shadow-indigo-600/25 transition-all"
          >
            Solicitar Orçamento
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Abrir menu de navegação"
          aria-expanded={mobileOpen}
          className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-slate-950 px-4 py-5 space-y-3">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contato"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-sm font-semibold px-4 py-3"
          >
            Solicitar Orçamento
          </a>
        </div>
      )}
    </header>
  );
}
