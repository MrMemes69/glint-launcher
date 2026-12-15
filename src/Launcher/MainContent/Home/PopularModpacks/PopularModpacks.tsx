import { useEffect, useState } from 'react';
import { loaderName, packLoaders, searchPacks, type Modpack } from '../../../../services/modrinth';
import type { ModpackSelection } from '../../../../types/launcher';
import { compactNumber } from '../../../../utils/format';
import { Icon } from '../../../Shared/Icon';
import { PackImage } from '../../../Shared/PackImage';

interface PopularModpacksProps {
  active: boolean;
  onOpenPack: (selection: ModpackSelection) => void;
  onBrowseAll: () => void;
}

export function PopularModpacks({ active, onOpenPack, onBrowseAll }: PopularModpacksProps) {
  const [packs, setPacks] = useState<Modpack[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || packs) return;
    const controller = new AbortController();
    setFailed(false);

    searchPacks({ query: '', loader: '', version: '', category: '', sort: 'downloads', page: 0 }, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setPacks(data.hits.slice(0, 4));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });

    return () => controller.abort();
  }, [active, attempt, packs]);

  return (
    <section className="catalog-spotlight" aria-labelledby="spotlight-heading">
      <div className="catalog-spotlight-head">
        <div className="flex min-w-0 items-center gap-2">
          <span className="catalog-spotlight-badge" aria-hidden="true">
            <Icon name="layers" className="h-3.5 w-3.5" />
          </span>
          <h2 id="spotlight-heading">Popular modpacks</h2>
          <span className="catalog-spotlight-sub">Modrinth catalog</span>
        </div>
        <button type="button" onClick={onBrowseAll} className="section-link">
          Browse all <Icon name="chevron" className="h-4 w-4" />
        </button>
      </div>

      <div>
        {failed ? (
          <div className="pack-empty">
            <Icon name="box" />
            <h3>Modrinth catalog offline</h3>
            <p>Check your connection or open Modpacks to try again.</p>
            <button
              type="button"
              onClick={() => {
                setPacks(null);
                setAttempt(n => n + 1);
              }}
              className="flint-action"
            >
              <Icon name="refresh" className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : !packs ? (
          <div className="spotlight-list" aria-hidden="true">
            {Array.from({ length: 4 }, (_, idx) => (
              <div key={idx} className="spotlight-card">
                <span className="h-11 w-11 shrink-0 rounded-md bg-white/5" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3.5 w-40 rounded bg-white/5" />
                  <div className="h-3 w-64 max-w-full rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="spotlight-list">
            {packs.map(pack => {
              const loaders = pack.categories
                .filter(c => packLoaders.some(l => l === c))
                .slice(0, 2)
                .map(loaderName);

              return (
                <button
                  key={pack.project_id}
                  type="button"
                  onClick={() => onOpenPack({ source: 'modrinth', pack, filters: { loader: '', version: '' } })}
                  className="spotlight-card"
                >
                  <PackImage
                    url={pack.icon_url}
                    allowedHosts={['cdn.modrinth.com']}
                    className="spotlight-pack-image"
                    iconClassName="h-5 w-5"
                  />

                  <span className="spotlight-card-body">
                    <strong>{pack.title}</strong>
                    <p>{pack.description}</p>
                    <span className="spotlight-card-meta">
                      <span>by {pack.author}</span>
                      {loaders.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[var(--ink-soft)]">{loaders.join(', ')}</span>
                        </>
                      )}
                    </span>
                  </span>

                  <span className="spotlight-card-stat">
                    <strong>{compactNumber.format(pack.downloads)}</strong>
                    <span>downloads</span>
                  </span>

                  <Icon name="chevron" className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
