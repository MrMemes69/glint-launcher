import { useCallback, useEffect, useState } from 'react';
import { curseForgeStatus } from '../../../services/curseforge';
import type { ModpackSelection } from '../../../types/launcher';
import { Icon } from '../../Shared/Icon';
import { CurseForgeCatalog } from './CurseForgeCatalog';
import { ModrinthCatalog } from './ModrinthCatalog';

interface ModpacksProps {
  active: boolean;
  onOpenPack: (selection: ModpackSelection) => void;
}

export function Modpacks({ active, onOpenPack }: ModpacksProps) {
  const [source, setSource] = useState<'modrinth' | 'curseforge'>('modrinth');
  const [modrinthError, setModrinthError] = useState(false);
  const [cfStatus, setCfStatus] = useState<'checking' | 'ready' | 'missing' | 'invalid'>('checking');
  const [cfRetry, setCfRetry] = useState(0);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    curseForgeStatus(controller.signal)
      .then(state => {
        if (controller.signal.aborted) return;
        if (!state.configured) setCfStatus('missing');
        else if (!state.valid) setCfStatus('invalid');
        else setCfStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setCfStatus('missing');
      });
    return () => controller.abort();
  }, [active, cfRetry]);

  const handleCurseForgeReady = useCallback(() => {
    setCfStatus('ready');
  }, []);

  return (
    <section aria-label="Modpack catalog">
      <div className="source-switch" role="tablist" aria-label="Modpack sources">
        <button type="button" role="tab" aria-selected={source === 'modrinth'} onClick={() => setSource('modrinth')}>
          <span className="source-symbol source-modrinth">
            <Icon name="layers" className="h-4 w-4" />
          </span>
          <span className="flex min-w-0 items-baseline gap-2 truncate">
            <strong>Modrinth</strong>
            <small>.mrpack</small>
          </span>
          <span className="source-status">{modrinthError ? 'Unavailable' : 'Live'}</span>
        </button>

        <button type="button" role="tab" aria-selected={source === 'curseforge'} onClick={() => setSource('curseforge')}>
          <span className="source-symbol source-curseforge">
            <Icon name="box" className="h-4 w-4" />
          </span>
          <span className="flex min-w-0 items-baseline gap-2 truncate">
            <strong>CurseForge</strong>
            <small>.zip</small>
          </span>
          <span className="source-status">
            {cfStatus === 'ready' ? 'Live' : cfStatus === 'checking' ? 'Checking' : 'Catalog'}
          </span>
        </button>
      </div>

      {source === 'curseforge' ? (
        <CurseForgeCatalog
          active={active && source === 'curseforge'}
          retryToken={cfRetry}
          onRetry={() => setCfRetry(n => n + 1)}
          onReady={handleCurseForgeReady}
          onOpenPack={onOpenPack}
        />
      ) : (
        <ModrinthCatalog
          active={active && source === 'modrinth'}
          onOpenPack={onOpenPack}
          onErrorChange={setModrinthError}
        />
      )}
    </section>
  );
}
