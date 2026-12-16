import Link from 'next/link';
import { Instagram, Linkedin, Shield, Sparkles, Youtube } from 'lucide-react';
import type { CompanyData } from '@/lib/api';

interface FooterProps {
  company: CompanyData;
}

export function Footer({ company }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg">{company.name}</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">{company.tagline}</p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-semibold text-white mb-3">Contato</h3>
          <p>{company.phone}</p>
          <p>{company.email}</p>
          <p className="text-slate-400">{company.address}</p>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-white text-sm">Acompanhe-nos</h3>
          <div className="flex items-center gap-3">
            {company.socialLinks?.youtube && (
              <a
                href={company.socialLinks.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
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
                className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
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
                className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
          </div>
          <div className="pt-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              Área Administrativa
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {company.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
