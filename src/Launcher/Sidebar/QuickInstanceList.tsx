import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem } from '../Shared/InstanceEmblem';

interface QuickInstanceListProps {
  instances: Instance[];
  selectedId: string;
  onSelect: (id: string) => void;
  onLaunch: (id: string) => void;
  onCreate: () => void;
  onViewAll: () => void;
}

export function QuickInstanceList({
  instances,
  selectedId,
  onSelect,
  onLaunch,
  onCreate,
  onViewAll,
}: QuickInstanceListProps) {
  return (
    <section className="rail-instances" aria-label="Quick instances">
      <div className="rail-section-head">
        <span>Your instances</span>
        <button type="button" onClick={onCreate} title="New instance" aria-label="Create new instance">
          <Icon name="plus" className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="rail-instance-list">
        {instances.slice(0, 5).map(item => {
          const isSelected = item.id === selectedId;
          return (
            <div key={item.id} className={`rail-instance-item ${isSelected ? 'rail-instance-active' : ''}`}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={isSelected}
                title={`${item.name} · ${item.loader} ${item.version}`}
                className="rail-instance-btn"
              >
                <span className="rail-instance-icon">
                  <InstanceEmblem kind={item.kind} className="h-[18px] w-[18px]" />
                </span>
                <span className="rail-instance-name">{item.name}</span>
                {isSelected ? (
                  <Icon name="check" className="rail-instance-check h-3.5 w-3.5 shrink-0 text-[var(--green)]" />
                ) : (
                  <span className="rail-instance-ver">{item.version}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onLaunch(item.id)}
                aria-label={`Play ${item.name}`}
                title={`Play ${item.name}`}
                className="rail-instance-play"
              >
                <Icon name="play" className="h-3 w-3 fill-current" />
              </button>
            </div>
          );
        })}

        <button type="button" onClick={onCreate} className="rail-instance-create">
          <span className="rail-slot">
            <Icon name="plus" className="h-3.5 w-3.5" />
          </span>
          <span>Create instance</span>
        </button>

        {instances.length > 5 && (
          <button type="button" onClick={onViewAll} className="rail-instance-more">
            <span>View all {instances.length}</span>
            <Icon name="chevron" className="h-3 w-3" />
          </button>
        )}
      </div>
    </section>
  );
}
