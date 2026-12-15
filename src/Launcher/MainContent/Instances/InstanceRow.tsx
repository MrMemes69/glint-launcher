import { useEffect, useState } from 'react';
import type { Instance } from '../../../types/launcher';
import { memoryLabel } from '../../../utils/format';
import { Icon } from '../../Shared/Icon';
import { InstanceEmblem } from '../../Shared/InstanceEmblem';

interface InstanceRowProps {
  item: Instance;
  current: boolean;
  memory: number;
  canDelete: boolean;
  select: () => void;
  play: () => void;
  edit: () => void;
  duplicate: () => void;
  remove: () => void;
}

export function InstanceRow({
  item,
  current,
  memory,
  canDelete,
  select,
  play,
  edit,
  duplicate,
  remove,
}: InstanceRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = window.setTimeout(() => setConfirmDelete(false), 3500);
    return () => window.clearTimeout(t);
  }, [confirmDelete]);

  return (
    <div className={`library-row ${current ? 'library-row-current' : ''}`}>
      <button type="button" onClick={select} className="library-identity text-left">
        <span className="instance-art">
          <InstanceEmblem kind={item.kind} className="h-7 w-7" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold" title={item.name}>
            {item.name}
          </span>
          <span className="mt-1 block font-mono text-xs tabular-nums text-[var(--muted)]">
            {item.loader} · {item.version}
            {item.mods > 0 ? ` · ${item.mods} mods` : ''} · {item.last}
          </span>
        </span>
      </button>

      <p className="library-group truncate text-sm text-[var(--muted)]" title={item.group}>
        {item.group}
      </p>

      <div className="library-memory">
        <p className="font-mono text-sm tabular-nums">{memoryLabel(item.memory ?? memory)}</p>
        {current && <p className="mt-0.5 text-xs font-medium text-[var(--green)]">Selected</p>}
      </div>

      <div className="library-actions">
        <button
          type="button"
          onClick={play}
          aria-label={`Play ${item.name}`}
          title={`Play ${item.name}`}
          className="flint-action flint-primary"
        >
          <Icon name="play" className="h-3.5 w-3.5 fill-current" />
          <span>Play</span>
        </button>
        <button
          type="button"
          onClick={edit}
          aria-label={`Edit ${item.name}`}
          title="Edit configuration"
          className="flint-action"
        >
          <Icon name="edit" className="h-4 w-4" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={duplicate}
          aria-label={`Duplicate ${item.name}`}
          title="Duplicate configuration"
          className="flint-action square-action"
        >
          <Icon name="copy" className="h-4 w-4" />
        </button>
        {canDelete &&
          (confirmDelete ? (
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                remove();
              }}
              aria-label={`Confirm delete ${item.name}`}
              className="flint-action flint-danger text-xs text-red-300"
            >
              Confirm
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${item.name}`}
              title="Delete instance"
              className="flint-action square-action flint-danger"
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          ))}
      </div>
    </div>
  );
}
