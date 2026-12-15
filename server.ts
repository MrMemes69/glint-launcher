import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const CF_API_BASE = 'https://api.curseforge.com/v1';
const MINECRAFT_GAME_ID = '432';
const MODPACKS_CLASS_ID = '4471';
const PAGE_SIZE = 12;

const LOADER_IDS: Record<string, string> = {
  forge: '1',
  cauldron: '2',
  liteloader: '3',
  fabric: '4',
  quilt: '5',
  neoforge: '6',
};

const SORT_FIELDS: Record<string, string> = {
  popularity: '2',
  downloads: '6',
  updated: '3',
  name: '4',
  featured: '1',
};

function getCurseForgeKey(): string {
  return process.env.CURSEFORGE_API_KEY?.trim() || '';
}

function isAllowedCdnUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'edge.forgecdn.net' || host === 'mediafilez.forgecdn.net' || host.endsWith('.forgecdn.net');
  } catch {
    return false;
  }
}

function sanitizeFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  return cleaned || 'modpack.zip';
}

async function cfRequest<T>(apiPath: string, apiKey: string): Promise<{ status: number; data?: T; errorText?: string }> {
  const response = await fetch(`${CF_API_BASE}${apiPath}`, {
    headers: {
      Accept: 'application/json',
      'x-api-key': apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    return { status: response.status, errorText };
  }

  const data = (await response.json()) as T;
  return { status: 200, data };
}

function handleCurseForgeError(res: Response, status: number): void {
  if (status === 401 || status === 403) {
    res.status(403).json({
      code: 'INVALID_KEY',
      error: 'CurseForge rejected the configured API key (403 Forbidden). Add a valid Core API key from console.curseforge.com to CURSEFORGE_API_KEY in Secrets.',
    });
    return;
  }
  if (status === 429) {
    res.status(429).json({
      code: 'RATE_LIMITED',
      error: 'CurseForge is rate limiting requests. Wait a moment and try again.',
    });
    return;
  }
  res.status(502).json({
    code: 'UPSTREAM_ERROR',
    error: 'CurseForge could not complete this request right now.',
  });
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/curseforge/status', async (_req: Request, res: Response) => {
    const apiKey = getCurseForgeKey();
    if (!apiKey) {
      res.json({ configured: false, valid: false, reason: 'MISSING_KEY' });
      return;
    }
    try {
      const check = await cfRequest<{ data: unknown[] }>(`/categories?gameId=${MINECRAFT_GAME_ID}&classId=${MODPACKS_CLASS_ID}`, apiKey);
      if (check.status === 200) {
        res.json({ configured: true, valid: true });
      } else if (check.status === 401 || check.status === 403) {
        res.json({ configured: true, valid: false, reason: 'INVALID_KEY' });
      } else {
        res.json({ configured: true, valid: false, reason: 'UPSTREAM_ERROR' });
      }
    } catch {
      res.json({ configured: true, valid: false, reason: 'NETWORK_ERROR' });
    }
  });

  app.get('/api/curseforge/meta', async (_req: Request, res: Response) => {
    const apiKey = getCurseForgeKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'CurseForge API key is not configured. Set CURSEFORGE_API_KEY in Secrets.',
      });
      return;
    }

    try {
      const [versionsResp, categoriesResp] = await Promise.all([
        cfRequest<{ data: { versionString: string; approved: boolean }[] }>('/minecraft/version', apiKey),
        cfRequest<{ data: { id: number; name: string; slug: string; parentCategoryId: number }[] }>(`/categories?gameId=${MINECRAFT_GAME_ID}&classId=${MODPACKS_CLASS_ID}`, apiKey),
      ]);

      if (versionsResp.status !== 200) {
        handleCurseForgeError(res, versionsResp.status);
        return;
      }
      if (categoriesResp.status !== 200) {
        handleCurseForgeError(res, categoriesResp.status);
        return;
      }

      const versions = (versionsResp.data?.data ?? [])
        .map(v => v.versionString)
        .filter(v => /^\d+\.\d+(\.\d+)?$/.test(v));

      const categories = (categoriesResp.data?.data ?? [])
        .filter(c => c.id !== Number(MODPACKS_CLASS_ID))
        .map(c => ({ id: c.id, name: c.name, slug: c.slug }))
        .sort((a, b) => a.name.localeCompare(b.name));

      res.json({ versions, categories });
    } catch {
      res.status(502).json({ code: 'UPSTREAM_ERROR', error: 'Failed to connect to CurseForge.' });
    }
  });

  app.get('/api/curseforge/search', async (req: Request, res: Response) => {
    const apiKey = getCurseForgeKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'CurseForge API key is not configured. Set CURSEFORGE_API_KEY in Secrets.',
      });
      return;
    }

    const query = typeof req.query.query === 'string' ? req.query.query.trim().slice(0, 150) : '';
    const version = typeof req.query.version === 'string' && /^\d+\.\d+(\.\d+)?$/.test(req.query.version.trim()) ? req.query.version.trim() : '';
    const loaderKey = typeof req.query.loader === 'string' ? req.query.loader.trim().toLowerCase() : '';
    const loaderId = LOADER_IDS[loaderKey] || '';
    const categoryId = typeof req.query.categoryId === 'string' && /^\d+$/.test(req.query.categoryId.trim()) ? req.query.categoryId.trim() : '';
    const sortKey = typeof req.query.sort === 'string' ? req.query.sort.trim().toLowerCase() : 'downloads';
    const sortField = SORT_FIELDS[sortKey] || SORT_FIELDS.downloads;
    const rawPage = typeof req.query.page === 'string' ? Number.parseInt(req.query.page, 10) : 0;
    const page = Number.isFinite(rawPage) && rawPage >= 0 && rawPage <= 800 ? rawPage : 0;

    const params = new URLSearchParams({
      gameId: MINECRAFT_GAME_ID,
      classId: MODPACKS_CLASS_ID,
      pageSize: String(PAGE_SIZE),
      index: String(page * PAGE_SIZE),
      sortField,
      sortOrder: 'desc',
    });

    if (query) params.set('searchFilter', query);
    if (version) params.set('gameVersion', version);
    if (loaderId) params.set('modLoaderType', loaderId);
    if (categoryId) params.set('categoryId', categoryId);

    try {
      const result = await cfRequest<{
        data: unknown[];
        pagination?: { totalCount?: number };
      }>(`/mods/search?${params.toString()}`, apiKey);

      if (result.status !== 200 || !result.data) {
        handleCurseForgeError(res, result.status);
        return;
      }

      res.json({
        hits: result.data.data ?? [],
        total_hits: result.data.pagination?.totalCount ?? result.data.data?.length ?? 0,
      });
    } catch {
      res.status(502).json({ code: 'UPSTREAM_ERROR', error: 'Failed to connect to CurseForge.' });
    }
  });

  app.get('/api/curseforge/mods/:modId/files', async (req: Request, res: Response) => {
    const apiKey = getCurseForgeKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'CurseForge API key is not configured. Set CURSEFORGE_API_KEY in Secrets.',
      });
      return;
    }

    const { modId } = req.params;
    if (!/^\d+$/.test(modId)) {
      res.status(400).json({ error: 'Invalid CurseForge project ID.' });
      return;
    }

    const version = typeof req.query.version === 'string' && /^\d+\.\d+(\.\d+)?$/.test(req.query.version.trim()) ? req.query.version.trim() : '';
    const loaderKey = typeof req.query.loader === 'string' ? req.query.loader.trim().toLowerCase() : '';
    const loaderId = LOADER_IDS[loaderKey] || '';

    const params = new URLSearchParams({ pageSize: '30' });
    if (version) params.set('gameVersion', version);
    if (loaderId) params.set('modLoaderType', loaderId);

    try {
      const result = await cfRequest<{ data: unknown[] }>(`/mods/${modId}/files?${params.toString()}`, apiKey);
      if (result.status !== 200 || !result.data) {
        handleCurseForgeError(res, result.status);
        return;
      }
      res.json({ files: result.data.data ?? [] });
    } catch {
      res.status(502).json({ code: 'UPSTREAM_ERROR', error: 'Failed to load CurseForge releases.' });
    }
  });

  app.get('/api/curseforge/mods/:modId/files/:fileId/download', async (req: Request, res: Response) => {
    const apiKey = getCurseForgeKey();
    if (!apiKey) {
      res.status(503).json({ error: 'CurseForge API key is not configured.' });
      return;
    }

    const { modId, fileId } = req.params;
    if (!/^\d+$/.test(modId) || !/^\d+$/.test(fileId)) {
      res.status(400).json({ error: 'Invalid CurseForge file identifier.' });
      return;
    }

    try {
      const [urlResp, fileResp] = await Promise.all([
        cfRequest<{ data: string }>(`/mods/${modId}/files/${fileId}/download-url`, apiKey),
        cfRequest<{ data: { fileName?: string; downloadUrl?: string } }>(`/mods/${modId}/files/${fileId}`, apiKey),
      ]);

      const downloadUrl = urlResp.data?.data || fileResp.data?.data?.downloadUrl || '';
      if (!downloadUrl || !isAllowedCdnUrl(downloadUrl)) {
        res.status(403).json({ error: 'This file cannot be downloaded directly outside CurseForge.' });
        return;
      }

      const upstream = await fetch(downloadUrl, { redirect: 'error' });
      if (!upstream.ok || !upstream.body) {
        res.status(502).json({ error: 'CurseForge CDN download failed.' });
        return;
      }

      const filename = sanitizeFilename(fileResp.data?.data?.fileName || `curseforge-${modId}-${fileId}.zip`);
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      const length = upstream.headers.get('content-length');
      if (length) res.setHeader('Content-Length', length);

      Readable.fromWeb(upstream.body as Parameters<typeof Readable.fromWeb>[0]).pipe(res);
    } catch {
      res.status(502).json({ error: 'Download interrupted or blocked by CurseForge.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Glint server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
