import { useEffect, useRef, useState } from 'react';
import {
  curseForgeLoaderName,
  curseForgeLoaderNames,
  curseForgeLoaders,
  curseForgeMeta,
  curseForgePageSize,
  searchCurseForgePacks,
  type CurseForgeFilters,
  type CurseForgePack,
} from '../../../services/curseforge';
import type { ModpackSelection } from '../../../types/launcher';
import { compactNumber } from '../../../utils/format';
import { Icon, IconLabel } from '../../Shared/Icon';
import { PackImage } from '../../Shared/PackImage';

const initialCfFilters: CurseForgeFilters = {
  query: '',
  loader: '',
  version: '',
  categoryId: '',
  sort: 'downloads',
  page: 0,
};

const curseForgeCatalogUrl = 'https://www.curseforge.com/minecraft/search?class=modpacks';

interface CurseForgeCatalogProps {
  active: boolean;
  retryToken: number;
  onRetry: () => void;
  onReady: () => void;
  onOpenPack: (selection: ModpackSelection) => void;
}

export function CurseForgeCatalog({
  active,
  retryToken,
  onRetry,
  onReady,
  onOpenPack,
}: CurseForgeCatalogProps) {
  const [filters, setFilters] = useState<CurseForgeFilters>(initialCfFilters);
  const [versions, setVersions] = useState<string[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string; slug: string }[]>([]);
  const [results, setResults] = useState<{ hits: CurseForgePack[]; total_hits: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resultHead = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!active || versions.length) return;
    const controller = new AbortController();
    curseForgeMeta(controller.signal)
      .then(meta => {
        if (controller.signal.aborted) return;
        setVersions(meta.versions);
        setCategories(meta.categories);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [active, versions.length, retryToken]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const timer = window.setTimeout(() => {
      searchCurseForgePacks({ ...filters, query: filters.query.trim() }, controller.signal)
        .then(data => {
          if (!controller.signal.aborted) {
            setResults(data);
            onReady();
          }
        })
        .catch(e => {
          if (!controller.signal.aborted) {
            setError(
              e instanceof Error && e.name !== 'TypeError'
                ? e.message
                : 'Couldn’t connect to CurseForge. Check your connection and try again.',
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, active, retryToken, onReady]);

  function patch(value: Partial<CurseForgeFilters>) {
    setFilters(previous => ({ ...previous, page: 0, ...value }));
  }

  function movePage(page: number) {
    setFilters(previous => ({ ...previous, page }));
    resultHead.current?.focus({ preventScroll: true });
    resultHead.current?.scrollIntoView({ block: 'nearest' });
  }

  const total = results?.total_hits ?? 0;
  const filtered = Boolean(filters.loader || filters.version || filters.categoryId || filters.query.trim());

  return (
    <>
      <div className="catalog-controls">
        <label className="catalog-search">
          <Icon name="search" className="h-4 w-4" />
          <input
            type="search"
            aria-label="Search CurseForge modpacks"
            value={filters.query}
            maxLength={150}
            onChange={e => patch({ query: e.target.value })}
            placeholder="Search CurseForge modpacks…"
          />
        </label>

        <div className="catalog-filters">
          <label>
            <IconLabel icon="box">Game version</IconLabel>
            {versions.length ? (
              <select value={filters.version} onChange={e => patch({ version: e.target.value })}>
                <option value="">Any version</option>
                {versions.map(version => (
                  <option key={version}>{version}</option>
                ))}
              </select>
            ) : (
              <input
                value={filters.version}
                maxLength={24}
                onChange={e => patch({ version: e.target.value.trim() })}
                placeholder="Any version"
              />
            )}
          </label>

          <label>
            <IconLabel icon="cpu">Mod loader</IconLabel>
            <select value={filters.loader} onChange={e => patch({ loader: e.target.value })}>
              <option value="">Any loader</option>
              {curseForgeLoaders.map(loader => (
                <option key={loader} value={loader}>
                  {curseForgeLoaderName(loader)}
                </option>
              ))}
            </select>
          </label>

          <label>
            <IconLabel icon="tag">Category</IconLabel>
            <select value={filters.categoryId} onChange={e => patch({ categoryId: e.target.value })}>
              <option value="">All categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            <IconLabel icon="sort">Sort by</IconLabel>
            <select value={filters.sort} onChange={e => patch({ sort: e.target.value })}>
              <option value="downloads">Most downloaded</option>
              <option value="popularity">Popularity</option>
              <option value="updated">Recently updated</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
      </div>

      <div className="catalog-heading">
        <h2 ref={resultHead} tabIndex={-1}>
          {filtered ? 'Search results' : 'CurseForge modpacks'}
        </h2>
        <span role="status">
          {loading
            ? 'Searching CurseForge…'
            : error
              ? 'Catalog unavailable'
              : `${total.toLocaleString()} ${total === 1 ? 'pack' : 'packs'}`}
        </span>
        {filtered && (
          <button className="flint-action catalog-reset" onClick={() => setFilters(initialCfFilters)}>
            <Icon name="close" className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="pack-results" aria-hidden="true">
          {Array.from({ length: 6 }, (_, n) => (
            <div className="pack-card pack-skeleton" key={n}>
              <span />
              <div>
                <i />
                <i />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="pack-empty">
          <span className="source-symbol source-curseforge">
            <Icon name="box" />
          </span>
          <h3>CurseForge unavailable</h3>
          <p>{error}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button className="flint-action" onClick={onRetry}>
              <Icon name="refresh" className="h-4 w-4" />
              Try again
            </button>
            <a className="flint-action flint-primary" href={curseForgeCatalogUrl} target="_blank" rel="noreferrer">
              Open CurseForge <Icon name="external" className="h-4 w-4" />
            </a>
          </div>
        </div>
      ) : !results?.hits.length ? (
        <div className="pack-empty">
          <Icon name="search" />
          <h3>Nothing quite matches yet</h3>
          <p>Try another name, or remove a filter to broaden your CurseForge search.</p>
          <button className="flint-action" onClick={() => setFilters(initialCfFilters)}>
            <Icon name="refresh" className="h-4 w-4" />
            Start a fresh search
          </button>
        </div>
      ) : (
        <>
          <div className="pack-results">
            {results.hits.map(pack => {
              const author = pack.authors?.[0]?.name || 'CurseForge author';
              const loaders = curseForgeLoaderNames(pack);
              return (
                <button
                  key={pack.id}
                  className="pack-card"
                  aria-label={`View versions for ${pack.name}`}
                  onClick={() =>
                    onOpenPack({
                      source: 'curseforge',
                      pack,
                      filters: { loader: filters.loader, version: filters.version },
                    })
                  }
                >
                  <span className="pack-card-top">
                    <PackImage url={pack.logo?.thumbnailUrl || pack.logo?.url} allowedHosts={['forgecdn.net']} />
                    <span className="pack-card-title">
                      <strong>{pack.name}</strong>
                      <span>by {author}</span>
                    </span>
                    <Icon name="chevron" className="ml-auto h-4 w-4 text-[var(--gold)]" />
                  </span>
                  <span className="pack-description">{pack.summary}</span>
                  <span className="pack-meta">
                    <span className="pack-tags">{loaders.join(' · ')}</span>
                    <span className="pack-count" title={`${pack.downloadCount.toLocaleString()} downloads`}>
                      <Icon name="download" className="h-3.5 w-3.5" />
                      {compactNumber.format(pack.downloadCount)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="catalog-pagination">
            <span>
              {filters.page * curseForgePageSize + 1}–{filters.page * curseForgePageSize + results.hits.length} of{' '}
              {total.toLocaleString()}
            </span>
            <div>
              <button className="flint-action" disabled={filters.page === 0} onClick={() => movePage(filters.page - 1)}>
                <Icon name="chevron" className="h-4 w-4 rotate-180" /> Previous
              </button>
              <button
                className="flint-action"
                disabled={
                  (filters.page + 1) * curseForgePageSize >= total ||
                  (filters.page + 1) * curseForgePageSize >= 10000
                }
                onClick={() => movePage(filters.page + 1)}
              >
                Next <Icon name="chevron" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
