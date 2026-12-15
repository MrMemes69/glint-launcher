export const curseForgePageSize = 12;
export const curseForgeLoaders = ['forge', 'neoforge', 'fabric', 'quilt'] as const;

export const curseForgeLoaderName = (loader: string) =>
  ({ forge: 'Forge', neoforge: 'NeoForge', fabric: 'Fabric', quilt: 'Quilt' })[loader] ?? loader;

export type CurseForgePack = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  downloadCount: number;
  logo?: { thumbnailUrl?: string; url?: string } | null;
  authors?: { name: string }[];
  categories?: { id: number; name: string }[];
  latestFilesIndexes?: { gameVersion: string; modLoader?: number }[];
  links?: { websiteUrl?: string };
};

export type CurseForgeFile = {
  id: number;
  displayName: string;
  fileName: string;
  fileDate: string;
  fileLength: number;
  releaseType: 1 | 2 | 3; // 1 = release, 2 = beta, 3 = alpha
  gameVersions: string[];
  isAvailable: boolean;
};

export type CurseForgeFilters = {
  query: string;
  loader: string;
  version: string;
  categoryId: string;
  sort: string;
  page: number;
};

export class CurseForgeError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'CurseForgeError';
    this.code = code;
  }
}

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string; code?: string } | null;
    throw new CurseForgeError(
      body?.error || 'CurseForge could not load this request. Try again in a moment.',
      body?.code,
    );
  }
  return response.json() as Promise<T>;
}

export function curseForgeStatus(signal: AbortSignal) {
  return request<{ configured: boolean; valid: boolean; reason?: string }>('/api/curseforge/status', signal);
}

export function curseForgeMeta(signal: AbortSignal) {
  return request<{ versions: string[]; categories: { id: number; name: string; slug: string }[] }>(
    '/api/curseforge/meta',
    signal,
  );
}

export function searchCurseForgePacks(filters: CurseForgeFilters, signal: AbortSignal) {
  const params = new URLSearchParams({
    query: filters.query,
    loader: filters.loader,
    version: filters.version,
    categoryId: filters.categoryId,
    sort: filters.sort,
    page: String(filters.page),
  });
  return request<{ hits: CurseForgePack[]; total_hits: number }>(`/api/curseforge/search?${params}`, signal);
}

export function curseForgeFiles(
  pack: CurseForgePack,
  { loader, version }: Pick<CurseForgeFilters, 'loader' | 'version'>,
  signal: AbortSignal,
) {
  const params = new URLSearchParams();
  if (loader) params.set('loader', loader);
  if (version) params.set('version', version);
  return request<{ files: CurseForgeFile[] }>(`/api/curseforge/mods/${pack.id}/files?${params}`, signal);
}

export function curseForgeDownloadPath(packId: number, fileId: number) {
  return `/api/curseforge/mods/${packId}/files/${fileId}/download`;
}

export function curseForgePackPage(pack: CurseForgePack) {
  const url = pack.links?.websiteUrl;
  if (url && url.startsWith('https://www.curseforge.com/')) return url;
  return `https://www.curseforge.com/minecraft/modpacks/${encodeURIComponent(pack.slug)}`;
}

export function curseForgeLoaderNames(pack: CurseForgePack): string[] {
  const map: Record<number, string> = { 1: 'Forge', 4: 'Fabric', 5: 'Quilt', 6: 'NeoForge' };
  const names = new Set<string>();
  for (const idx of pack.latestFilesIndexes ?? []) {
    if (idx.modLoader && map[idx.modLoader]) names.add(map[idx.modLoader]);
  }
  return [...names].slice(0, 2);
}

export function curseForgeReleaseType(releaseType: number): 'release' | 'beta' | 'alpha' {
  if (releaseType === 1) return 'release';
  if (releaseType === 2) return 'beta';
  return 'alpha';
}
