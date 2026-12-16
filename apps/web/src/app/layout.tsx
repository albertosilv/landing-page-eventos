import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SuaEmpresa Eventos — Plataforma Inteligente de Eventos',
  description:
    'Organização de congressos, feiras, shows, eventos corporativos e festivais com agenda dinâmica e campanhas inteligentes.',
  openGraph: {
    title: 'SuaEmpresa Eventos — Plataforma Inteligente de Eventos',
    description:
      'Conectando pessoas, ideias e experiências através de eventos inesquecíveis.',
    type: 'website',
    locale: 'pt_BR',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
