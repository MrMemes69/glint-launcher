import { useState } from 'react';
import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem } from '../Shared/InstanceEmblem';
import { buttonClass, fieldClass } from '../Shared/styles';

const loaderChoices = [
  ['Vanilla', 'Original game', 'grass'],
  ['Fabric', 'Lightweight modding', 'diamond'],
  ['Forge', 'Established modpacks', 'craft'],
  ['NeoForge', 'Modern Forge ecosystem', 'stone'],
] as const;

interface GameVersionTabProps {
  draft: Instance;
  initialVersion?: string;
  incompatible: boolean;
  onChange: (values: Partial<Instance>) => void;
}

export function GameVersionTab({ draft, initialVersion, incompatible, onChange }: GameVersionTabProps) {
  const [versionQuery, setVersionQuery] = useState('');
  const [showOld, setShowOld] = useState(false);

  const versions = ['1.21.4', '1.21.1', '1.20.1', '1.19.2', ...(showOld ? ['1.16.5', '1.12.2', '1.8.9'] : [])];

  return (
    <>
      <div>
        <h3 className="text-sm font-semibold">Mod loader</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">Choose how this instance runs Minecraft.</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {loaderChoices.map(([loader, help, kind]) => (
          <button
            key={loader}
            type="button"
            aria-pressed={draft.loader === loader}
            onClick={() =>
              onChange({
                loader,
                loaderVersion: '',
                group: loader === 'Vanilla' ? 'Vanilla' : 'Modded',
              })
            }
            className={`flex min-h-[72px] items-center gap-2.5 rounded-md border p-3 text-left transition focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
              draft.loader === loader
                ? 'border-[var(--line-hover)] bg-white/[0.08]'
                : 'border-[var(--line)] bg-[var(--inset)] hover:border-[var(--line-strong)]'
            }`}
          >
            <InstanceEmblem kind={kind} className="h-8 w-8" />
            <span>
              <span className="block text-sm font-medium">{loader}</span>
              <span className="mt-0.5 block text-xs text-[var(--muted)]">{help}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-3 focus-within:border-[var(--gold)]">
          <Icon name="search" className="h-4 w-4 text-[var(--muted)]" />
          <input
            aria-label="Search Minecraft versions"
            value={versionQuery}
            onChange={e => setVersionQuery(e.target.value)}
            placeholder="Find a version…"
            className="min-h-10 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>

        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showOld}
            onChange={e => setShowOld(e.target.checked)}
            className="h-4 w-4 accent-[var(--gold)]"
          />
          Older releases
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {versions
          .filter(v => v.includes(versionQuery))
          .map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={draft.version === v}
              onClick={() => onChange({ version: v })}
              className={`${buttonClass} border font-mono tabular-nums ${
                draft.version === v
                  ? 'border-[var(--line-hover)] bg-white/[0.09] text-[var(--gold-bright)]'
                  : 'border-[var(--line)] bg-[var(--inset)] hover:border-[var(--line-strong)]'
              }`}
            >
              {draft.version === v && <Icon name="check" className="h-4 w-4" />}
              {v}
            </button>
          ))}
      </div>

      {draft.loader !== 'Vanilla' && (
        <label className="block text-sm">
          Loader version override
          <input
            value={draft.loaderVersion || ''}
            maxLength={64}
            onChange={e => onChange({ loaderVersion: e.target.value })}
            placeholder="Automatic (recommended)"
            className={fieldClass}
          />
        </label>
      )}

      {incompatible && (
        <p role="alert" className="text-sm text-amber-200">
          Choose a newer game version or a different loader.
        </p>
      )}

      {initialVersion && initialVersion !== draft.version && (
        <p className="text-sm text-amber-200">
          Changing versions may affect existing worlds or mods. Back up before launching.
        </p>
      )}
    </>
  );
}
