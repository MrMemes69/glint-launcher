import type { Instance } from '../../../../types/launcher';
import { Icon } from '../../../Shared/Icon';
import { InstanceEmblem } from '../../../Shared/InstanceEmblem';

interface QuickSwitchProps {
  instances: Instance[];
  selectedId: string;
  onSelectInstance: (id: string) => void;
  onCreateInstance: () => void;
  onBrowseInstances: () => void;
  onConfigureInstance: (id: string) => void;
}

export function QuickSwitch({
  instances,
  selectedId,
  onSelectInstance,
  onCreateInstance,
  onBrowseInstances,
  onConfigureInstance,
}: QuickSwitchProps) {
  return (
    <section className="home-section" aria-labelledby="jump-back-heading">
      <div className="section-header">
        <h2 id="jump-back-heading">Quick switch</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onCreateInstance} className="section-link">
            <Icon name="plus" className="h-3.5 w-3.5" />
            <span>New instance</span>
          </button>
          <button type="button" onClick={onBrowseInstances} className="section-link">
            <span>All instances</span>
            <Icon name="chevron" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="instance-shelf">
        {instances.slice(0, 4).map(item => {
          const isSelected = item.id === selectedId;
          return (
            <div key={item.id} className={`shelf-card ${isSelected ? 'shelf-card-active' : ''}`}>
              <button
                type="button"
                onClick={() => onSelectInstance(item.id)}
                aria-pressed={isSelected}
                className="shelf-card-select"
              >
                <span className="shelf-card-icon">
                  <InstanceEmblem kind={item.kind} className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="shelf-card-title" title={item.name}>
                    {item.name}
                  </strong>
                  <span className="shelf-card-meta">
                    {item.loader} {item.version} · {item.last}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onConfigureInstance(item.id)}
                aria-label={`Configure ${item.name}`}
                title={`Configure ${item.name}`}
                className="shelf-card-edit"
              >
                <Icon name="sliders" className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
