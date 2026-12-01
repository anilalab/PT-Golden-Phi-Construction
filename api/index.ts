import type { IncomingMessage, ServerResponse } from 'http';
import { app, ensureBootstrapped } from '../server.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const route = parsed.searchParams.get('__route');
      if (route && (route.startsWith('/api/') || route.startsWith('/uploads/'))) {
        parsed.searchParams.delete('__route');
        const qs = parsed.searchParams.toString();
        req.url = qs ? `${route}?${qs}` : route;
      }
    } catch {
      // Keep original req.url if URL parsing fails
    }
  }

  await ensureBootstrapped();
  return app(req as any, res as any);
}
