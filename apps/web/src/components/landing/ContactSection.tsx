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
  const [lgpdConsent, setLgpdConsent] = useState(false);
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
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
        throw new Error(msg ?? 'Não foi possível enviar sua solicitação. Tente novamente.');
      }

      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setLgpdConsent(false);
      setFeedback({
        type: 'success',
        text: 'Solicitação recebida! Nossa equipe comercial retornará em breve.',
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
    <section id="contato" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 bg-white">
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white p-8 sm:p-10 flex flex-col justify-between gap-10">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                Contato & Orçamento
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
                Vamos tirar o seu próximo evento do papel?
              </h2>
              <p className="text-sm text-indigo-100/80 leading-relaxed">
                Conte os detalhes do seu projeto ou fale direto com nosso time pelo WhatsApp para um
                atendimento consultivo.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3.5 text-slate-200">
                <span className="p-2.5 rounded-xl bg-white/10">
                  <Phone className="w-4 h-4 text-indigo-300" />
                </span>
                <span>{company.phone}</span>
              </div>
              <div className="flex items-center gap-3.5 text-slate-200">
                <span className="p-2.5 rounded-xl bg-white/10">
                  <Mail className="w-4 h-4 text-indigo-300" />
                </span>
                <span>{company.email}</span>
              </div>
              <div className="flex items-center gap-3.5 text-slate-200">
                <span className="p-2.5 rounded-xl bg-white/10">
                  <MapPin className="w-4 h-4 text-indigo-300" />
                </span>
                <span>{company.address}</span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm px-5 py-3.5 shadow-lg transition-colors w-full sm:w-fit"
            >
              <MessageCircle className="w-4 h-4" />
              Atendimento via WhatsApp
            </a>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 p-8 sm:p-10 space-y-5">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Solicitar Proposta</h3>
              <p className="text-sm text-slate-500 mt-1">
                Preencha o formulário abaixo e responderemos em até 24 horas úteis.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lead-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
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
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  E-mail *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lead-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Telefone / WhatsApp
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(83) 99999-0000"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-type"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tipo de evento
                </label>
                <select
                  id="lead-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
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
              <label
                htmlFor="lead-message"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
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
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={lgpdConsent}
                onChange={(e) => setLgpdConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                Concordo com o tratamento dos meus dados pessoais pela {company.name} exclusivamente
                para retorno comercial desta solicitação de orçamento, conforme a{' '}
                <strong>LGPD (Lei nº 13.709/2018)</strong>. Posso solicitar a exclusão dos meus
                dados a qualquer momento pelo e-mail {company.email}.
              </span>
            </label>

            {feedback && (
              <div
                role="status"
                className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2 ${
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-60 text-white font-semibold text-sm px-6 py-3.5 shadow-md shadow-indigo-600/20 transition-all"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Enviando...' : 'Enviar Solicitação de Orçamento'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
