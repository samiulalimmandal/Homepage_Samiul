import { type FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Mail, MapPin, Phone, Send } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface FormState {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  website: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  organization: '',
  subject: '',
  message: '',
  website: '',
};

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [referenceId, setReferenceId] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json().catch(() => ({}))
        : {};

      if (response.status === 404 || response.status === 405 || !contentType.includes('application/json')) {
        const mailtoSubject = encodeURIComponent(form.subject || 'Portfolio Inquiry');
        const mailtoBody = encodeURIComponent(
          `Name: ${form.name}\nEmail: ${form.email}${form.organization ? `\nOrganization: ${form.organization}` : ''}\n\n${form.message}`
        );
        window.location.href = `mailto:${portfolioData.profile.email}?subject=${mailtoSubject}&body=${mailtoBody}`;
        setStatus('success');
        setFeedback(`Opened your email client to send your message to ${portfolioData.profile.email}.`);
        return;
      }

      if (!response.ok || !data.ok) {
        setStatus('error');
        setFeedback(data.error || 'Unable to send message. Please verify your details and try again.');
        return;
      }

      setStatus('success');
      setReferenceId(data.referenceId || '');
      setFeedback(data.message || 'Your message has been delivered.');
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
      setFeedback('Network error while connecting to the notification service. Please try emailing directly.');
    }
  }

  return (
    <section id="contact" className="py-14 sm:py-20 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Contact
            </h2>

            <div className="space-y-4 text-sm">
              <a
                href={`mailto:${portfolioData.profile.email}`}
                className="flex items-start gap-3 text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                <Mail className="w-4 h-4 mt-1 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Email ID</div>
                  <div className="font-medium break-all">{portfolioData.profile.email}</div>
                </div>
              </a>

              <a
                href={`tel:${portfolioData.profile.phone.replace(/[^+\d]/g, '')}`}
                className="flex items-start gap-3 text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                <Phone className="w-4 h-4 mt-1 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Phone</div>
                  <div className="font-medium tabular-nums">{portfolioData.profile.phone}</div>
                </div>
              </a>

              <div className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                <MapPin className="w-4 h-4 mt-1 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Address</div>
                  <div className="font-medium">{portfolioData.profile.institution}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {portfolioData.profile.address}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={portfolioData.meta.resumePdfUrl}
                download={portfolioData.meta.resumeDownloadFilename}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download CV</span>
              </a>
              <a
                href={portfolioData.profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 dark:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-5"
              noValidate
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Name <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Email <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Institution / Organization
                  </label>
                  <input
                    id="contact-org"
                    name="organization"
                    type="text"
                    maxLength={120}
                    placeholder="Optional"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Subject <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={150}
                    placeholder="Subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Message <span className="text-rose-600 dark:text-rose-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={3000}
                  placeholder="Write your message..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400 resize-y"
                />
              </div>

              {status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-lg border border-teal-200 dark:border-teal-800/80 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{feedback}</p>
                    {referenceId && (
                      <p className="text-xs font-mono text-teal-700 dark:text-teal-300 mt-0.5 tabular-nums">
                        Reference: {referenceId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-lg border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-sm"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <p>{feedback}</p>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
