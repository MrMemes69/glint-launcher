import type { Instance } from '../../types/launcher';
import { memoryLabel } from '../../utils/format';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem } from '../Shared/InstanceEmblem';
import { InstancePicker } from './InstancePicker';

interface LaunchDockProps {
  instances: Instance[];
  selected: Instance;
  launchMemory: number;
  onSelectInstance: (id: string) => void;
  onManageInstances: () => void;
  onOpenEditor: (id: string, tab?: string) => void;
  onLaunch: () => void;
}

export function LaunchDock({
  instances,
  selected,
  launchMemory,
  onSelectInstance,
  onManageInstances,
  onOpenEditor,
  onLaunch,
}: LaunchDockProps) {
  return (
    <footer className="launch-dock" aria-label="Minecraft launch controls">
      <span className="instance-art dock-art">
        <InstanceEmblem kind={selected.kind} className="h-7 w-7" />
      </span>

      <div className="dock-picker">
        <label htmlFor="launch-instance" className="flint-eyebrow">
          Active instance
        </label>
        <InstancePicker
          instances={instances}
          selected={selected}
          onChange={onSelectInstance}
          onManage={onManageInstances}
        />
        <p id="launch-instance-details">
          {selected.loader} {selected.version} · {memoryLabel(launchMemory)} RAM
          {selected.mods > 0 ? ` · ${selected.mods} mods` : ''} · Last played {selected.last}
        </p>
      </div>

      <div className="dock-actions">
        <button
          type="button"
          onClick={() => onOpenEditor(selected.id, 'Mods & packs')}
          className="flint-action dock-secondary-link"
        >
          <Icon name="box" className="h-4 w-4" />
          <span>Mods</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenEditor(selected.id, 'Worlds & files')}
          className="flint-action dock-secondary-link"
        >
          <Icon name="folder" className="h-4 w-4" />
          <span>Worlds</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenEditor(selected.id)}
          aria-label={`Configure ${selected.name}`}
          title="Configure instance"
          className="flint-action dock-edit"
        >
          <Icon name="sliders" className="h-4 w-4" />
          <span>Configure</span>
        </button>
        <span className="dock-divider" aria-hidden="true" />
        <button type="button" onClick={onLaunch} className="flint-action flint-primary dock-play">
          <Icon name="play" className="h-4 w-4 fill-current" />
          <span>Play</span>
        </button>
      </div>
    </footer>
  );
}
