import { useEffect, useRef, useState } from 'react';
import {
  loaderName,
  packGameVersions,
  packLoaders,
  packPageSize,
  searchPacks,
  type Modpack,
  type PackFilters,
} from '../../../services/modrinth';
import type { ModpackSelection } from '../../../types/launcher';
import { compactNumber } from '../../../utils/format';
import { Icon, IconLabel } from '../../Shared/Icon';
import { PackImage } from '../../Shared/PackImage';

const categories = [
  ['adventure', 'Adventure'],
  ['optimization', 'Optimization'],
  ['technology', 'Technology'],
  ['magic', 'Magic'],
  ['quests', 'Quests'],
  ['multiplayer', 'Multiplayer'],
];

const initialFilters: PackFilters = { query: '', loader: '', version: '', category: '', sort: 'downloads', page: 0 };

interface ModrinthCatalogProps {
  active: boolean;
  onOpenPack: (selection: ModpackSelection) => void;
  onErrorChange: (hasError: boolean) => void;
}

export function ModrinthCatalog({ active, onOpenPack, onErrorChange }: ModrinthCatalogProps) {
  const [filters, setFilters] = useState<PackFilters>(initialFilters);
  const [versions, setVersions] = useState<string[]>([]);
  const [results, setResults] = useState<{ hits: Modpack[]; total_hits: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  const resultHead = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    onErrorChange(Boolean(error));
  }, [error, onErrorChange]);

  useEffect(() => {
    if (!active || versions.length) return;
    const controller = new AbortController();
    packGameVersions(controller.signal)
      .then(tags => {
        if (!controller.signal.aborted) {
          setVersions(tags.filter(tag => tag.version_type === 'release').map(tag => tag.version));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [active, versions.length]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const timer = window.setTimeout(() => {
      searchPacks({ ...filters, query: filters.query.trim() }, controller.signal)
        .then(data => {
          if (!controller.signal.aborted) setResults(data);
        })
        .catch(e => {
          if (!controller.signal.aborted) {
            setError(
              e instanceof Error && e.name !== 'TypeError'
                ? e.message
                : 'Couldn’t connect to Modrinth. Check your connection and try again.',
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
  }, [filters, active, retry]);

  function patch(value: Partial<PackFilters>) {
    setFilters(previous => ({ ...previous, page: 0, ...value }));
  }

  function movePage(page: number) {
    setFilters(previous => ({ ...previous, page }));
    resultHead.current?.focus({ preventScroll: true });
    resultHead.current?.scrollIntoView({ block: 'nearest' });
  }

  const total = results?.total_hits ?? 0;
  const filtered = Boolean(filters.loader || filters.version || filters.category || filters.query.trim());

  return (
    <>
      <div className="catalog-controls">
        <label className="catalog-search">
          <Icon name="search" className="h-4 w-4" />
          <input
            type="search"
            aria-label="Search Modrinth modpacks"
            value={filters.query}
            maxLength={150}
            onChange={e => patch({ query: e.target.value })}
            placeholder="Search Modrinth modpacks…"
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
              {packLoaders.map(loader => (
                <option key={loader} value={loader}>
                  {loaderName(loader)}
                </option>
              ))}
            </select>
          </label>

          <label>
            <IconLabel icon="tag">Category</IconLabel>
            <select value={filters.category} onChange={e => patch({ category: e.target.value })}>
              <option value="">All categories</option>
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <IconLabel icon="sort">Sort by</IconLabel>
            <select value={filters.sort} onChange={e => patch({ sort: e.target.value })}>
              <option value="downloads">Most downloaded</option>
              <option value="relevance">Relevance</option>
              <option value="updated">Recently updated</option>
              <option value="newest">Newest first</option>
            </select>
          </label>
        </div>
      </div>

      <div className="catalog-heading">
        <h2 ref={resultHead} tabIndex={-1}>
          {filtered ? 'Search results' : 'Modrinth modpacks'}
        </h2>
        <span role="status">
          {loading
            ? 'Searching Modrinth…'
            : error
              ? 'Catalog unavailable'
              : `${total.toLocaleString()} ${total === 1 ? 'pack' : 'packs'}`}
        </span>
        {filtered && (
          <button className="flint-action catalog-reset" onClick={() => setFilters(initialFilters)}>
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
          <Icon name="box" />
          <h3>We couldn’t load the packs</h3>
          <p>{error}</p>
          <button className="flint-action" onClick={() => setRetry(n => n + 1)}>
            <Icon name="refresh" className="h-4 w-4" />
            Try again
          </button>
        </div>
      ) : !results?.hits.length ? (
        <div className="pack-empty">
          <Icon name="search" />
          <h3>Nothing quite matches yet</h3>
          <p>Try another name, or give your search a little more room by removing a filter.</p>
          <button className="flint-action" onClick={() => setFilters(initialFilters)}>
            <Icon name="refresh" className="h-4 w-4" />
            Start a fresh search
          </button>
        </div>
      ) : (
        <>
          <div className="pack-results">
            {results.hits.map(pack => (
              <button
                key={pack.project_id}
                className="pack-card"
                aria-label={`View versions for ${pack.title}`}
                onClick={() =>
                  onOpenPack({
                    source: 'modrinth',
                    pack,
                    filters: { loader: filters.loader, version: filters.version },
                  })
                }
              >
                <span className="pack-card-top">
                  <PackImage url={pack.icon_url} allowedHosts={['cdn.modrinth.com']} />
                  <span className="pack-card-title">
                    <strong>{pack.title}</strong>
                    <span>by {pack.author}</span>
                  </span>
                  <Icon name="chevron" className="ml-auto h-4 w-4 text-[var(--gold)]" />
                </span>
                <span className="pack-description">{pack.description}</span>
                <span className="pack-meta">
                  <span className="pack-tags">
                    {pack.categories
                      .filter(category => packLoaders.some(loader => loader === category))
                      .slice(0, 2)
                      .map(loaderName)
                      .join(' · ')}
                  </span>
                  <span className="pack-count" title={`${pack.downloads.toLocaleString()} downloads`}>
                    <Icon name="download" className="h-3.5 w-3.5" />
                    {compactNumber.format(pack.downloads)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="catalog-pagination">
            <span>
              {filters.page * packPageSize + 1}–{filters.page * packPageSize + results.hits.length} of{' '}
              {total.toLocaleString()}
            </span>
            <div>
              <button className="flint-action" disabled={filters.page === 0} onClick={() => movePage(filters.page - 1)}>
                <Icon name="chevron" className="h-4 w-4 rotate-180" /> Previous
              </button>
              <button
                className="flint-action"
                disabled={(filters.page + 1) * packPageSize >= total || (filters.page + 1) * packPageSize >= 10000}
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
