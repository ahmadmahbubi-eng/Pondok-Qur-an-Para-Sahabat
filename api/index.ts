import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../server/apiApp.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const app = createApiApp();

function normalizeVercelApiUrl(req: IncomingMessage): void {
  const rawUrl = req.url || '/api';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    const forwardedPath = parsed.searchParams.get('__pqps_path');
    if (forwardedPath !== null) {
      parsed.searchParams.delete('__pqps_path');
      const safeSegments = forwardedPath
        .split('/')
        .map((segment) => segment.trim())
        .filter((segment) => segment.length > 0 && segment !== '.' && segment !== '..');
      const cleanPath =
        safeSegments.length === 1 && safeSegments[0] === 'index' ? '' : safeSegments.join('/');
      const qs = parsed.searchParams.toString();
      req.url = `/api${cleanPath ? `/${cleanPath}` : ''}${qs ? `?${qs}` : ''}`;
      return;
    }

    if (parsed.pathname === '/api/index' || parsed.pathname === '/index' || parsed.pathname === '/') {
      const qs = parsed.searchParams.toString();
      req.url = `/api${qs ? `?${qs}` : ''}`;
    }
  } catch {
    // Keep original req.url if parsing fails
  }
}

export default function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return new Promise<void>((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);

    try {
      normalizeVercelApiUrl(req);
      app(
        req as unknown as Parameters<typeof app>[0],
        res as unknown as Parameters<typeof app>[1]
      );
    } catch {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            ok: false,
            status: 'api_error',
            error: 'Terjadi kesalahan internal pada layanan API PQPS.',
          })
        );
      }
      resolve();
    }
  });
}
