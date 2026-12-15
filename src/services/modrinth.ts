const api = 'https://api.modrinth.com/v2';

export const packPageSize = 12;
export const packLoaders = ['fabric', 'forge', 'neoforge', 'quilt'] as const;

export const loaderName = (loader: string) =>
  ({ fabric: 'Fabric', forge: 'Forge', neoforge: 'NeoForge', quilt: 'Quilt' })[loader] ?? loader;

export type Modpack = {
  project_id: string;
  slug: string;
  title: string;
  author: string;
  description: string;
  icon_url: string | null;
  downloads: number;
  categories: string[];
  display_categories: string[];
};

export type PackFilters = {
  query: string;
  loader: string;
  version: string;
  category: string;
  sort: string;
  page: number;
};

export type PackRelease = {
  id: string;
  name: string;
  version_number: string;
  version_type: 'release' | 'beta' | 'alpha';
  date_published: string;
  game_versions: string[];
  loaders: string[];
  files: { url: string; filename: string; size: number; primary: boolean }[];
};

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${api}${path}`, { signal });
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Modrinth is rate limiting requests. Wait a moment and try again.');
    }
    throw new Error('Modrinth couldn’t load this request. Try again in a moment.');
  }
  return response.json();
}

export function searchPacks(filters: PackFilters, signal: AbortSignal) {
  const facets = [['project_type:modpack']];
  if (filters.loader) facets.push([`categories:${filters.loader}`]);
  if (filters.category) facets.push([`categories:${filters.category}`]);
  if (filters.version) facets.push([`versions:${filters.version}`]);

  const params = new URLSearchParams({
    query: filters.query,
    facets: JSON.stringify(facets),
    index: filters.sort,
    limit: String(packPageSize),
    offset: String(filters.page * packPageSize),
  });

  return request<{ hits: Modpack[]; total_hits: number }>(`/search?${params}`, signal);
}

export function packGameVersions(signal: AbortSignal) {
  return request<{ version: string; version_type: string }[]>('/tag/game_version', signal);
}

export function packReleases(
  pack: Modpack,
  { loader, version }: Pick<PackFilters, 'loader' | 'version'>,
  signal: AbortSignal,
) {
  const params = new URLSearchParams();
  if (loader) params.set('loaders', JSON.stringify([loader]));
  if (version) params.set('game_versions', JSON.stringify([version]));
  return request<PackRelease[]>(`/project/${encodeURIComponent(pack.project_id)}/version?${params}`, signal);
}

export function packFile(release: PackRelease) {
  const archives = release.files.filter(file => {
    if (!file.filename.toLowerCase().endsWith('.mrpack')) return false;
    try {
      const url = new URL(file.url);
      return url.origin === 'https://cdn.modrinth.com' && url.pathname.startsWith('/data/');
    } catch {
      return false;
    }
  });
  return archives.find(file => file.primary) ?? archives[0];
}

export function packPage(pack: Modpack) {
  return `https://modrinth.com/modpack/${encodeURIComponent(pack.slug)}`;
}
