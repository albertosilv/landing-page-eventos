import Link from 'next/link';
import { Instagram, Linkedin, Shield, Sparkles, Youtube } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface FooterProps {
  company: CompanyData;
}

export function Footer({ company }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-white">
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={`Logotipo ${company.name}`}
                className="w-9 h-9 rounded-xl object-cover border border-white/15"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-fuchsia-500 flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4" />
              </div>
            )}
            <span className="font-bold text-lg tracking-tight">{company.name}</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">{company.tagline}</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-white mb-3">Navegação</h3>
          <ul className="space-y-2 text-slate-400">
            <li>
              <a href="#sobre" className="hover:text-white transition-colors">
                Sobre a Empresa
              </a>
            </li>
            <li>
              <a href="#servicos" className="hover:text-white transition-colors">
                Serviços
              </a>
            </li>
            <li>
              <a href="#eventos" className="hover:text-white transition-colors">
                Próximos Eventos
              </a>
            </li>
            <li>
              <a href="#galeria" className="hover:text-white transition-colors">
                Galeria
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="font-semibold text-white mb-3">Contato</h3>
          <p className="text-slate-300">{company.phone}</p>
          <p className="text-slate-300">{company.email}</p>
          <p className="text-slate-400 text-xs leading-relaxed pt-1">{company.address}</p>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-white text-sm">Canais Oficiais</h3>
          <div className="flex items-center gap-2.5">
            {company.socialLinks?.youtube && (
              <a
                href={company.socialLinks.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
            {company.socialLinks?.instagram && (
              <a
                href={company.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-pink-500/20 text-slate-300 hover:text-pink-300 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {company.socialLinks?.linkedin && (
              <a
                href={company.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
          </div>
          <div className="pt-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs text-slate-300 hover:text-white transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              Painel Administrativo
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {company.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
