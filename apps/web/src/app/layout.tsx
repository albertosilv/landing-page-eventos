import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Lumina Eventos — Produção, Congressos, Feiras e Festivais',
  description:
    'Lumina Eventos: produção completa de congressos, feiras de negócios, shows, eventos corporativos e festivais com agenda dinâmica e campanhas inteligentes.',
  openGraph: {
    title: 'Lumina Eventos — Experiências Memoráveis de Alto Impacto',
    description:
      'Transformamos encontros em experiências memoráveis com produção técnica de excelência e agenda dinâmica.',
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
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
