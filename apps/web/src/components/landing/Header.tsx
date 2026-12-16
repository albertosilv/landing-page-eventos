'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Instagram, Menu, Sparkles, X, Youtube } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface HeaderProps {
  company: CompanyData;
}

const NAV_ITEMS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Eventos', href: '#eventos' },
  { label: 'Galeria', href: '#galeria' },
  { label: 'Contato', href: '#contato' },
];

export function Header({ company }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="#inicio" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
            {company.name}
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {company.socialLinks?.youtube && (
            <a
              href={company.socialLinks.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube oficial"
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
              className="p-2 rounded-lg text-slate-500 hover:text-pink-600 hover:bg-pink-50 transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
          )}
          <a
            href="#contato"
            className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold px-4 py-2 shadow-sm transition-all"
          >
            Solicite um Orçamento
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Abrir menu de navegação"
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contato"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center rounded-lg bg-indigo-600 text-white text-sm font-semibold px-4 py-2.5"
          >
            Solicite um Orçamento
          </a>
        </div>
      )}
    </header>
  );
}
