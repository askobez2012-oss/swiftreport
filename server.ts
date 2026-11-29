import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  createdAt: string;
}

const submissions: ContactSubmission[] = [];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'SwiftRtport',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/maps-config', (_req, res) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    res.json({ apiKey });
  });

  app.post('/api/contact', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body) {
      res.status(400).json({ error: 'Порожній запит. Заповніть обовʼязкові поля форми.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    const service = typeof body.service === 'string' ? body.service.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Вкажіть імʼя та прізвище (мінімум 2 символи).' });
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      res.status(400).json({ error: 'Перевірте формат корпоративної електронної пошти.' });
      return;
    }

    if (company.length < 2) {
      res.status(400).json({ error: 'Вкажіть назву вашої компанії.' });
      return;
    }

    const requestId = `SR-${Date.now().toString(36).toUpperCase()}`;
    const entry: ContactSubmission = {
      id: requestId,
      name,
      email,
      company,
      service: service || 'Комплексний пілот SwiftRtport',
      message,
      createdAt: new Date().toISOString(),
    };

    submissions.push(entry);

    res.status(201).json({
      ok: true,
      requestId: entry.id,
      receivedAt: entry.createdAt,
      service: entry.service,
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build artifacts not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SwiftRtport server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SwiftRtport server:', err);
  process.exit(1);
});
