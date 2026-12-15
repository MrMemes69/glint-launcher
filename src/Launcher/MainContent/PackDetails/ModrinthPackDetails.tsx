import { useEffect, useRef, useState } from 'react';
import {
  loaderName,
  packFile,
  packLoaders,
  packPage,
  packReleases,
  type Modpack,
  type PackFilters,
  type PackRelease,
} from '../../../services/modrinth';
import type { CreateModpackInstancePayload } from '../../../types/launcher';
import { downloadBlob, formatFileSize } from '../../../utils/format';
import { Icon, IconLabel } from '../../Shared/Icon';
import { PackImage } from '../../Shared/PackImage';

interface ModrinthPackDetailsProps {
  pack: Modpack;
  filters: Pick<PackFilters, 'loader' | 'version'>;
  onDownloaded: (pack: string, file: string) => void;
  onCreateInstance?: (payload: CreateModpackInstancePayload) => void;
}

const errorMessage = (error: unknown) =>
  error instanceof Error && error.name !== 'TypeError'
    ? error.message
    : 'Couldn’t connect to Modrinth. Check your connection and try again.';

export function ModrinthPackDetails({
  pack,
  filters,
  onDownloaded,
  onCreateInstance,
}: ModrinthPackDetailsProps) {
  const [releases, setReleases] = useState<PackRelease[] | null>(null);
  const [chosen, setChosen] = useState('');
  const [versionError, setVersionError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  const [tryAgain, setTryAgain] = useState(0);
  const transfer = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    packReleases(pack, filters, controller.signal)
      .then(list => {
        if (controller.signal.aborted) return;
        const available = list.filter(packFile).sort((a, b) => b.date_published.localeCompare(a.date_published));
        setReleases(available);
        setChosen((available.find(item => item.version_type === 'release') ?? available[0])?.id ?? '');
      })
      .catch(error => {
        if (!controller.signal.aborted) setVersionError(errorMessage(error));
      });
    return () => controller.abort();
  }, [pack, filters, tryAgain]);

  useEffect(() => () => transfer.current?.abort(), []);
  const release = releases?.find(item => item.id === chosen);
  const archive = release && packFile(release);

  async function downloadArchive() {
    if (!archive || transfer.current) return;
    const controller = new AbortController();
    transfer.current = controller;
    setBusy(true);
    setDownloadError('');
    setSent('');
    try {
      const response = await fetch(archive.url, { signal: controller.signal, redirect: 'error' });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      downloadBlob(archive.filename, blob);
      setSent(archive.filename);
      onDownloaded(pack.title, archive.filename);
    } catch {
      if (!controller.signal.aborted) {
        setDownloadError('The archive couldn’t be downloaded. Retry here or download it on Modrinth.');
      }
    } finally {
      transfer.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const releaseVersion =
    release?.game_versions.find(version => /^\d+\.\d+(\.\d+)?$/.test(version)) || filters.version || '1.21.4';
  const rawLoader =
    release?.loaders[0] || pack.categories.find(category => packLoaders.some(loader => loader === category)) || filters.loader || 'fabric';
  const normalizedLoader = rawLoader === 'neoforge' ? 'NeoForge' : rawLoader === 'forge' ? 'Forge' : 'Fabric';

  return (
    <div className="pack-details">
      <div className="flex items-center gap-3">
        <PackImage url={pack.icon_url} allowedHosts={['cdn.modrinth.com']} />
        <div>
          <p className="text-sm font-medium text-[var(--green)]">Modrinth</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            by {pack.author} · {pack.downloads.toLocaleString()} downloads
          </p>
        </div>
      </div>

      <p className="text-sm leading-6 text-[var(--ink-soft)]">{pack.description}</p>

      <section className="pack-release">
        <h3 className="text-sm font-semibold">
          <IconLabel icon="layers">Choose a release</IconLabel>
        </h3>
        {(filters.version || filters.loader) && (
          <p className="text-xs text-[var(--muted)]">
            Filtered to {[filters.version, filters.loader && loaderName(filters.loader)].filter(Boolean).join(' · ')}
          </p>
        )}

        {versionError ? (
          <div role="alert">
            <p className="text-sm text-[var(--gold)]">{versionError}</p>
            <button
              type="button"
              className="flint-action mt-2"
              onClick={() => {
                setVersionError('');
                setTryAgain(n => n + 1);
              }}
            >
              Retry releases
            </button>
          </div>
        ) : !releases ? (
          <p role="status" className="text-sm text-[var(--muted)]">
            Loading releases…
          </p>
        ) : releases.length ? (
          <label className="block text-sm">
            <span className="sr-only">Modpack release</span>
            <select
              disabled={busy}
              value={chosen}
              onChange={event => {
                setChosen(event.target.value);
                setSent('');
                setDownloadError('');
              }}
            >
              {releases.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.version_type}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            No downloadable archives match this selection. Check the project on Modrinth for other versions.
          </p>
        )}

        {release && archive && (
          <div className="pack-tags flex flex-wrap gap-2">
            {release.loaders.map(loader => (
              <span key={loader}>{loaderName(loader)}</span>
            ))}
            {release.game_versions.slice(0, 6).map(version => (
              <span key={version}>{version}</span>
            ))}
            <span>{formatFileSize(archive.size)}</span>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        {onCreateInstance && (
          <button
            className="flint-action flint-primary"
            type="button"
            onClick={() =>
              onCreateInstance({
                name: pack.title,
                version: releaseVersion,
                loader: normalizedLoader,
                notes: `Modrinth modpack by ${pack.author}.`,
                kind: 'diamond',
              })
            }
          >
            <Icon name="plus" className="h-4 w-4" />
            Add as instance
          </button>
        )}
        {archive && (
          <button className="flint-action" type="button" disabled={busy} onClick={() => void downloadArchive()}>
            <Icon name="download" className="h-4 w-4" />
            {busy ? 'Downloading…' : 'Download .mrpack'}
          </button>
        )}
        <a className="flint-action" href={packPage(pack)} target="_blank" rel="noreferrer">
          View on Modrinth <Icon name="external" className="h-4 w-4" />
        </a>
      </div>

      {sent && (
        <p role="status" className="break-all text-sm text-[var(--green)]">
          Downloaded {sent}.
        </p>
      )}
      {downloadError && (
        <p role="alert" className="text-sm text-[var(--gold)]">
          {downloadError}
        </p>
      )}
    </div>
  );
}
