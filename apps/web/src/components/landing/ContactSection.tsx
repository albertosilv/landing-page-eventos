'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { API_URL, type CompanyData } from '@/lib/api';

interface ContactSectionProps {
  company: CompanyData;
}

export function ContactSection({ company }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState('Congresso');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(`${API_URL}/institutional/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, eventType, message }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
        throw new Error(msg ?? 'Não foi possível enviar sua solicitação. Tente novamente.');
      }

      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setFeedback({
        type: 'success',
        text: 'Solicitação enviada com sucesso! Nossa equipe comercial entrará em contato em breve.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Erro ao enviar solicitação.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappUrl = `https://wa.me/${company.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Olá! Gostaria de solicitar um orçamento de evento com a ${company.name}.`,
  )}`;

  return (
    <section id="contato" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Contato & Orçamento
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Vamos tirar o seu próximo evento do papel?
            </h2>
            <p className="text-slate-600">
              Envie os detalhes do seu evento ou fale diretamente conosco pelo WhatsApp.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3 text-slate-700">
              <Phone className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>{company.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Mail className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>{company.email}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>{company.address}</span>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-5 py-3 shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Chamar no WhatsApp
          </a>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h3 className="text-xl font-bold text-slate-900">Solicitar Orçamento</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lead-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Nome completo *
              </label>
              <input
                id="lead-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lead-email" className="block text-xs font-semibold text-slate-700 mb-1">
                E-mail *
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lead-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Telefone / WhatsApp
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(83) 99999-0000"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lead-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de evento
              </label>
              <select
                id="lead-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="Congresso">Congresso</option>
                <option value="Feira de Negócios">Feira de Negócios</option>
                <option value="Show / Festival">Show / Festival</option>
                <option value="Evento Corporativo">Evento Corporativo</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="lead-message" className="block text-xs font-semibold text-slate-700 mb-1">
              Detalhes do evento *
            </label>
            <textarea
              id="lead-message"
              required
              minLength={10}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Conte sobre a data prevista, público estimado e estrutura desejada..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-lg px-4 py-3 text-sm flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 transition-colors"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Enviando...' : 'Enviar Solicitação de Orçamento'}
          </button>
        </form>
      </div>
    </section>
  );
}
