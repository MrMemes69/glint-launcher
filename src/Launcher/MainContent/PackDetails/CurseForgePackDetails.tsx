import { useEffect, useRef, useState } from 'react';
import {
  curseForgeDownloadPath,
  curseForgeFiles,
  curseForgeLoaderName,
  curseForgeLoaderNames,
  curseForgePackPage,
  curseForgeReleaseType,
  type CurseForgeFile,
  type CurseForgeFilters,
  type CurseForgePack,
} from '../../../services/curseforge';
import type { CreateModpackInstancePayload } from '../../../types/launcher';
import { downloadBlob, formatFileSize } from '../../../utils/format';
import { Icon, IconLabel } from '../../Shared/Icon';
import { PackImage } from '../../Shared/PackImage';

interface CurseForgePackDetailsProps {
  pack: CurseForgePack;
  filters: Pick<CurseForgeFilters, 'loader' | 'version'>;
  onDownloaded: (pack: string, file: string) => void;
  onCreateInstance?: (payload: CreateModpackInstancePayload) => void;
}

const errorMessage = (error: unknown) =>
  error instanceof Error && error.name !== 'TypeError'
    ? error.message
    : 'Couldn’t connect to CurseForge. Check your connection and try again.';

export function CurseForgePackDetails({
  pack,
  filters,
  onDownloaded,
  onCreateInstance,
}: CurseForgePackDetailsProps) {
  const [files, setFiles] = useState<CurseForgeFile[] | null>(null);
  const [chosen, setChosen] = useState<number>(0);
  const [versionError, setVersionError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  const [tryAgain, setTryAgain] = useState(0);
  const transfer = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    curseForgeFiles(pack, filters, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        const available = (data.files ?? [])
          .filter(file => file.isAvailable)
          .sort((a, b) => b.fileDate.localeCompare(a.fileDate));
        setFiles(available);
        setChosen((available.find(file => file.releaseType === 1) ?? available[0])?.id ?? 0);
      })
      .catch(error => {
        if (!controller.signal.aborted) setVersionError(errorMessage(error));
      });
    return () => controller.abort();
  }, [pack, filters, tryAgain]);

  useEffect(() => () => transfer.current?.abort(), []);
  const release = files?.find(item => item.id === chosen);

  async function downloadArchive() {
    if (!release || transfer.current) return;
    const controller = new AbortController();
    transfer.current = controller;
    setBusy(true);
    setDownloadError('');
    setSent('');
    try {
      const response = await fetch(curseForgeDownloadPath(pack.id, release.id), { signal: controller.signal });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      downloadBlob(release.fileName, blob);
      setSent(release.fileName);
      onDownloaded(pack.name, release.fileName);
    } catch {
      if (!controller.signal.aborted) {
        setDownloadError('The archive couldn’t be downloaded. Retry here or download it on CurseForge.');
      }
    } finally {
      transfer.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const author = pack.authors?.[0]?.name || 'CurseForge author';
  const releaseVersion =
    release?.gameVersions.find(version => /^\d+\.\d+(\.\d+)?$/.test(version)) || filters.version || '1.21.1';
  const releaseLoader = (() => {
    const loaders = curseForgeLoaderNames(pack);
    if (loaders.includes('NeoForge')) return 'NeoForge';
    if (loaders.includes('Fabric')) return 'Fabric';
    return 'Forge';
  })();

  return (
    <div className="pack-details">
      <div className="flex items-center gap-3">
        <PackImage url={pack.logo?.thumbnailUrl || pack.logo?.url} allowedHosts={['forgecdn.net']} />
        <div>
          <p className="text-sm font-medium text-[#f1b398]">CurseForge</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            by {author} · {pack.downloadCount.toLocaleString()} downloads
          </p>
        </div>
      </div>

      <p className="text-sm leading-6 text-[var(--ink-soft)]">{pack.summary}</p>

      <section className="pack-release">
        <h3 className="text-sm font-semibold">
          <IconLabel icon="layers">Choose a release</IconLabel>
        </h3>
        {(filters.version || filters.loader) && (
          <p className="text-xs text-[var(--muted)]">
            Filtered to {[filters.version, filters.loader && curseForgeLoaderName(filters.loader)].filter(Boolean).join(' · ')}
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
        ) : !files ? (
          <p role="status" className="text-sm text-[var(--muted)]">
            Loading releases…
          </p>
        ) : files.length ? (
          <label className="block text-sm">
            <span className="sr-only">Modpack release</span>
            <select
              disabled={busy}
              value={chosen}
              onChange={event => {
                setChosen(Number(event.target.value));
                setSent('');
                setDownloadError('');
              }}
            >
              {files.map(item => (
                <option key={item.id} value={item.id}>
                  {item.displayName || item.fileName} · {curseForgeReleaseType(item.releaseType)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            No downloadable archives match this selection. Check the project on CurseForge for other versions.
          </p>
        )}

        {release && (
          <div className="pack-tags flex flex-wrap gap-2">
            {release.gameVersions.slice(0, 6).map(version => (
              <span key={version}>{version}</span>
            ))}
            <span>{formatFileSize(release.fileLength)}</span>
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
                name: pack.name,
                version: releaseVersion,
                loader: releaseLoader,
                notes: `CurseForge modpack by ${author}.`,
                kind: 'craft',
              })
            }
          >
            <Icon name="plus" className="h-4 w-4" />
            Add as instance
          </button>
        )}
        {release && (
          <button className="flint-action" type="button" disabled={busy} onClick={() => void downloadArchive()}>
            <Icon name="download" className="h-4 w-4" />
            {busy ? 'Downloading…' : 'Download .zip'}
          </button>
        )}
        <a className="flint-action" href={curseForgePackPage(pack)} target="_blank" rel="noreferrer">
          View on CurseForge <Icon name="external" className="h-4 w-4" />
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
