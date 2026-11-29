import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Simple in-memory rate limit store (per IP, 5 requests per 15 minutes)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (net.isIPv4(lower)) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }
  if (net.isIPv6(lower)) {
    if (lower === '::1' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) {
      return true;
    }
  }
  return false;
}

function validateSafeWebhookUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (isPrivateOrLoopbackHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  organization?: string;
}

function validateContactBody(body: unknown): { valid: true; data: ContactPayload } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;

  // Honeypot field check (silently accept bots without dispatching)
  if (typeof record.website === 'string' && record.website.trim().length > 0) {
    return { valid: false, error: 'Submission rejected.' };
  }

  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const subject = typeof record.subject === 'string' ? record.subject.trim() : '';
  const message = typeof record.message === 'string' ? record.message.trim() : '';
  const organization = typeof record.organization === 'string' ? record.organization.trim().slice(0, 120) : '';

  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: 'Please enter your name (2–100 characters).' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 160) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }

  if (subject.length < 3 || subject.length > 150) {
    return { valid: false, error: 'Please provide a concise subject (3–150 characters).' };
  }

  if (message.length < 10 || message.length > 3000) {
    return { valid: false, error: 'Message must be between 10 and 3,000 characters.' };
  }

  return {
    valid: true,
    data: { name, email, subject, message, organization },
  };
}

function normalizeEnvSecret(raw?: string): string {
  if (!raw) return '';
  return raw.trim().replace(/^["']|["']$/g, '').trim();
}

function isUsableResendKey(raw?: string): boolean {
  const key = normalizeEnvSecret(raw);
  return key.startsWith('re_') && key.length >= 12 && !key.includes(' ');
}

async function sendResendEmail(payload: ContactPayload): Promise<{ sent: boolean; skippedReason?: string }> {
  const apiKey = normalizeEnvSecret(process.env.RESEND_API_KEY);
  const toEmail = normalizeEnvSecret(process.env.CONTACT_TO_EMAIL) || 'samiulmandal2580@gmail.com';
  const fromEmail = normalizeEnvSecret(process.env.RESEND_FROM_EMAIL) || 'Portfolio Contact <onboarding@resend.dev>';

  if (!apiKey) {
    return { sent: false, skippedReason: 'not_configured' };
  }

  if (!isUsableResendKey(apiKey)) {
    console.warn('[Contact] RESEND_API_KEY does not match Resend key format (expected re_...). Skipping Resend dispatch.');
    return { sent: false, skippedReason: 'invalid_format' };
  }

  const textBody = [
    `New portfolio inquiry from ${payload.name} (${payload.email})`,
    payload.organization ? `Organization: ${payload.organization}` : null,
    `Subject: ${payload.subject}`,
    '',
    payload.message,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: `[Portfolio] ${payload.subject}`,
        text: textBody,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown Resend error');
      console.warn(`[Contact] Resend delivery skipped (HTTP ${response.status}): ${errText}`);
      return { sent: false, skippedReason: `http_${response.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.warn('[Contact] Resend network request failed:', err instanceof Error ? err.message : 'Unknown error');
    return { sent: false, skippedReason: 'network_error' };
  }
}

async function sendWebhookNotification(payload: ContactPayload): Promise<boolean> {
  const rawWebhookUrl = normalizeEnvSecret(process.env.CONTACT_WEBHOOK_URL);
  if (!rawWebhookUrl) return false;

  const safeUrl = validateSafeWebhookUrl(rawWebhookUrl);
  if (!safeUrl) {
    console.warn('[Contact] CONTACT_WEBHOOK_URL was ignored because it must be a public HTTPS URL.');
    return false;
  }

  try {
    const response = await fetch(safeUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `New portfolio message from ${payload.name} (${payload.email}) — ${payload.subject}`,
        name: payload.name,
        email: payload.email,
        organization: payload.organization || undefined,
        subject: payload.subject,
        message: payload.message,
        receivedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      console.warn(`[Contact] Webhook notification skipped (HTTP ${response.status}).`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[Contact] Webhook request failed:', err instanceof Error ? err.message : 'Unknown error');
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      channels: {
        emailConfigured: isUsableResendKey(process.env.RESEND_API_KEY),
        webhookConfigured: Boolean(validateSafeWebhookUrl(normalizeEnvSecret(process.env.CONTACT_WEBHOOK_URL))),
        mapsConfigured: Boolean(normalizeEnvSecret(process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY)),
      },
    });
  });

  app.get('/api/maps-config', (_req: Request, res: Response) => {
    const apiKey = normalizeEnvSecret(process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ apiKey });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages sent recently. Please wait a few minutes before trying again.',
      });
      return;
    }

    const validation = validateContactBody(req.body);
    if (!validation.valid) {
      res.status(400).json({ ok: false, error: validation.error });
      return;
    }

    const payload = validation.data;
    const channelsDispatched: string[] = [];

    try {
      const [emailResult, webhookSent] = await Promise.all([
        sendResendEmail(payload),
        sendWebhookNotification(payload),
      ]);

      if (emailResult.sent) channelsDispatched.push('email');
      if (webhookSent) channelsDispatched.push('webhook');

      const referenceId = `INQ-${Date.now().toString(36).toUpperCase()}`;
      console.info(
        `[Contact] ${referenceId} from ${payload.email} (${payload.subject}) | channels=${channelsDispatched.join(',') || 'server-logged'}`
      );

      res.status(200).json({
        ok: true,
        referenceId,
        channels: channelsDispatched,
        message:
          channelsDispatched.length > 0
            ? 'Your message has been delivered and notification dispatched.'
            : 'Your message was received and logged by the server.',
      });
    } catch (error) {
      console.warn('Error processing contact form submission:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        ok: false,
        error: 'Unable to process your inquiry right now. Please email directly.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/assets/')) {
        res.status(404).end();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
