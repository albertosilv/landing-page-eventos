import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SuaEmpresa Eventos — Plataforma Inteligente de Eventos',
  description:
    'Landing page dinâmica com agenda integrada ao Google Calendar, campanhas semanais geradas por agentes de IA gratuitos e redes sociais.',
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
