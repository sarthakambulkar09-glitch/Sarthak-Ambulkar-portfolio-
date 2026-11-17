import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { UPLOADS_DIR } from './server/db.ts';
import { createApiRouter } from './server/routes.ts';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  // Security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Skip global JSON body parsing on raw binary upload route
  const jsonParser = express.json({ limit: '5mb' });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/api/admin/media/upload') {
      next();
      return;
    }
    jsonParser(req, res, next);
  });

  // Uploaded media & fonts directory (immutable cache, nosniff)
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (filePath.endsWith('.svg')) {
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline';");
        }
      }
    }),
    (_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      res.status(404).json({ error: 'Uploaded asset not found.' });
    }
  );

  // API Routes
  app.use('/api', createApiRouter());

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });

    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }

      try {
        const isAdminRoute = req.path === '/admin' || req.path.startsWith('/admin/');
        const templateName = isAdminRoute ? 'admin.html' : 'index.html';
        const templatePath = path.resolve(process.cwd(), templateName);
        const rawHtml = fs.readFileSync(templatePath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('/admin', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'admin.html'));
    });
    app.get('/admin/*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'admin.html'));
    });
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio CMS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Portfolio CMS server:', err);
  process.exit(1);
});
