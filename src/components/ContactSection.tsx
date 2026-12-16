import { type FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { ScrollReveal } from './ScrollReveal';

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

  function validateForm(): string | null {
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 100) {
      return 'Please enter your name (2–100 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
      return 'Please enter a valid email address.';
    }
    if (subject.length < 3 || subject.length > 150) {
      return 'Please provide a concise subject (3–150 characters).';
    }
    if (message.length < 10 || message.length > 3000) {
      return 'Message must be between 10 and 3,000 characters.';
    }
    return null;
  }

  async function dispatchViaFormSubmit(): Promise<boolean> {
    const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(portfolioData.profile.email)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: form.name.trim(),
        email: form.email.trim(),
        organization: form.organization.trim() || 'Not specified',
        subject: form.subject.trim(),
        message: form.message.trim(),
        _replyto: form.email.trim(),
        _subject: `[Portfolio] ${form.subject.trim()}`,
        _captcha: 'false',
        _template: 'table',
      }),
    });

    const data = await res.json().catch(() => ({}));
    const msg = String((data as { message?: string }).message || '').toLowerCase();
    const okFlag = (data as { success?: boolean | string }).success;
    return res.ok && (okFlag === true || okFlag === 'true' || msg.includes('activation'));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setReferenceId('');
    setFeedback('');

    if (form.website.trim().length > 0) {
      setStatus('success');
      setFeedback('Message sent!');
      setForm(INITIAL_FORM);
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setStatus('error');
      setFeedback(validationError);
      return;
    }

    setStatus('submitting');

    try {
      let deliveredByBackend = false;
      let backendRef = '';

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

        if (response.status === 400 && data.error) {
          setStatus('error');
          setFeedback(data.error);
          return;
        }
        if (response.status === 429) {
          setStatus('error');
          setFeedback(data.error || 'Too many messages sent recently. Please wait a few minutes before trying again.');
          return;
        }

        if (response.ok && data.ok) {
          backendRef = data.referenceId || '';
          const channels: string[] = Array.isArray(data.channels) ? data.channels : [];
          if (channels.includes('email')) {
            deliveredByBackend = true;
          }
        }
      } catch {
        // Fallback cleanly to static AJAX email delivery
      }

      if (deliveredByBackend) {
        setStatus('success');
        setReferenceId(backendRef);
        setFeedback('Message sent! Thank you for reaching out.');
        setForm(INITIAL_FORM);
        return;
      }

      const forwarded = await dispatchViaFormSubmit();
      if (!forwarded) {
        setStatus('error');
        setFeedback('Unable to send message right now. Please try again in a moment.');
        return;
      }

      setStatus('success');
      setReferenceId(backendRef);
      setFeedback('Message sent! Thank you for reaching out.');
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message. Please try again.');
    }
  }

  return (
    <section id="contact" className="py-14 sm:py-20 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <ScrollReveal className="lg:col-span-5 space-y-6">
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

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={portfolioData.profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`LinkedIn — ${portfolioData.profile.name}`}
                aria-label={`Open LinkedIn profile for ${portfolioData.profile.name}`}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <rect width="24" height="24" rx="4" fill="#0A66C2" />
                  <path
                    fill="#FFFFFF"
                    d="M7.12 9.5H4.43v8.69h2.69V9.5zM5.78 5.31a1.56 1.56 0 1 0 0 3.12 1.56 1.56 0 0 0 0-3.12zm13.79 7.64c0-2.66-1.42-3.9-3.31-3.9a2.86 2.86 0 0 0-2.59 1.43V9.5h-2.69c.04.76 0 8.69 0 8.69h2.69v-4.85c0-.26.02-.52.1-.71.21-.52.68-1.06 1.48-1.06 1.04 0 1.46.8 1.46 1.97v4.65h2.86v-5.24z"
                  />
                </svg>
              </a>

              {portfolioData.profile.facebookUrl && (
                <a
                  href={portfolioData.profile.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Facebook — ${portfolioData.profile.name}`}
                  aria-label={`Open Facebook profile for ${portfolioData.profile.name}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                    <circle cx="12" cy="12" r="11" fill="#1877F2" />
                    <path
                      fill="#FFFFFF"
                      d="M15.12 12.77l.45-2.9h-2.78V8c0-.8.39-1.57 1.64-1.57h1.27V3.96s-1.15-.2-2.25-.2c-2.3 0-3.8 1.39-3.8 3.91v2.2H7.1v2.9h2.55v7.02a10.2 10.2 0 0 0 3.14 0v-7.02h2.33z"
                    />
                  </svg>
                </a>
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-7">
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
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
