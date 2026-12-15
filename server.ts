import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'photos');
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function detectImageExtension(buffer: Buffer, contentType: string): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (isJpeg && (contentType.includes('jpeg') || contentType.includes('jpg'))) {
    return 'jpg';
  }

  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  if (isPng && contentType.includes('png')) {
    return 'png';
  }

  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  if (isWebp && contentType.includes('webp')) {
    return 'webp';
  }

  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads'), { maxAge: '7d' }));

  app.post(
    '/api/photos/upload',
    express.raw({
      type: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      limit: MAX_UPLOAD_BYTES,
    }),
    (req: Request, res: Response) => {
      try {
        const contentType = String(req.headers['content-type'] || '').toLowerCase();
        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: 'Bitte wähle eine gültige Bilddatei (JPG, PNG oder WebP).' });
          return;
        }
        if (body.length > MAX_UPLOAD_BYTES) {
          res.status(413).json({ error: 'Das Foto darf maximal 8 MB groß sein.' });
          return;
        }

        const ext = detectImageExtension(body, contentType);
        if (!ext) {
          res.status(400).json({
            error: 'Nicht unterstütztes Bildformat. Erlaubt sind JPG, PNG und WebP.',
          });
          return;
        }

        const safeName = `photo_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const targetPath = path.join(UPLOAD_DIR, safeName);
        fs.writeFileSync(targetPath, body);

        res.status(201).json({
          imageUrl: `/uploads/photos/${safeName}`,
          fileName: safeName,
        });
      } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Foto konnte nicht gespeichert werden.' });
      }
    },
  );

  app.delete('/api/photos/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!SAFE_FILENAME_REGEX.test(filename)) {
      res.status(400).json({ error: 'Ungültiger Dateiname.' });
      return;
    }

    const targetPath = path.resolve(UPLOAD_DIR, filename);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(403).json({ error: 'Zugriff verweigert.' });
      return;
    }

    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.status(200).json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
      plugins: [
        {
          name: 'disable-hmr-ws-client',
          enforce: 'post',
          transform(code: string, id: string) {
            if (id.includes('/vite/dist/client/client.mjs')) {
              return code
                .replace('await wsTransport.connect(handlers);', 'return;')
                .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
            }
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
