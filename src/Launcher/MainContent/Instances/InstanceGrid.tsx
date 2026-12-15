import type { Instance } from '../../../types/launcher';
import { memoryLabel } from '../../../utils/format';
import { Icon } from '../../Shared/Icon';
import { InstanceArtwork } from '../../Shared/InstanceArtwork';
import { InstanceEmblem } from '../../Shared/InstanceEmblem';

interface InstanceGridProps {
  instances: Instance[];
  selectedId: string;
  globalMemory: number;
  canDelete: boolean;
  onSelect: (id: string) => void;
  onLaunch: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (instance: Instance) => void;
  onDelete: (instance: Instance) => void;
}

export function InstanceGrid({
  instances,
  selectedId,
  globalMemory,
  canDelete,
  onSelect,
  onLaunch,
  onEdit,
  onDuplicate,
  onDelete,
}: InstanceGridProps) {
  return (
    <div className="library-grid">
      {instances.map(item => {
        const isSelected = item.id === selectedId;
        return (
          <div key={item.id} className={`instance-card ${isSelected ? 'instance-card-active' : ''}`}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={isSelected}
              className="flex flex-1 flex-col text-left"
            >
              <div className="instance-card-banner">
                <InstanceArtwork kind={item.kind} backdrop={item.backdrop} className="h-full w-full object-cover" />
                <div className="instance-card-banner-scrim" aria-hidden="true" />
                <span className="instance-card-icon">
                  <InstanceEmblem kind={item.kind} className="h-6 w-6" />
                </span>
              </div>
              <div className="instance-card-body">
                <strong className="instance-card-title" title={item.name}>
                  {item.name}
                </strong>
                <span className="instance-card-sub">
                  {item.loader} · {item.version}
                  {item.mods > 0 ? ` · ${item.mods} mods` : ''}
                </span>
                <div className="instance-card-foot">
                  <span>{item.last}</span>
                  <span className="instance-card-state">
                    {isSelected ? 'Selected' : memoryLabel(item.memory ?? globalMemory)}
                  </span>
                </div>
              </div>
            </button>

            <div className="instance-card-quick">
              <button
                type="button"
                onClick={() => onLaunch(item.id)}
                aria-label={`Play ${item.name}`}
                title={`Play ${item.name}`}
                className="instance-card-btn instance-card-play"
              >
                <Icon name="play" className="h-3.5 w-3.5 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => onEdit(item.id)}
                aria-label={`Edit ${item.name}`}
                title={`Edit ${item.name}`}
                className="instance-card-btn"
              >
                <Icon name="edit" className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(item)}
                aria-label={`Duplicate ${item.name}`}
                title={`Duplicate ${item.name}`}
                className="instance-card-btn"
              >
                <Icon name="copy" className="h-3.5 w-3.5" />
              </button>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  aria-label={`Delete ${item.name}`}
                  title={`Delete ${item.name}`}
                  className="instance-card-btn hover:!border-red-400/60 hover:!text-red-300"
                >
                  <Icon name="trash" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
