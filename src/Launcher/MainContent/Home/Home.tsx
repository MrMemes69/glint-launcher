import type { Instance, LauncherPageId, ModpackSelection } from '../../../types/launcher';
import { ActiveStage } from './ActiveStage/ActiveStage';
import { Noticeboard } from './Noticeboard/Noticeboard';
import { PopularModpacks } from './PopularModpacks/PopularModpacks';
import { QuickSwitch } from './QuickSwitch/QuickSwitch';

interface HomeProps {
  active: boolean;
  instances: Instance[];
  selected: Instance;
  launchMemory: number;
  readUpdates: string[];
  onSelectInstance: (id: string) => void;
  onCreateInstance: () => void;
  onOpenEditor: (id: string, tab?: string) => void;
  onNavigate: (page: LauncherPageId) => void;
  onOpenPack: (selection: ModpackSelection) => void;
  onMarkArticleRead: (id: string) => void;
  onMarkAllUpdatesRead: () => void;
}

export function Home({
  active,
  instances,
  selected,
  launchMemory,
  readUpdates,
  onSelectInstance,
  onCreateInstance,
  onOpenEditor,
  onNavigate,
  onOpenPack,
  onMarkArticleRead,
  onMarkAllUpdatesRead,
}: HomeProps) {
  return (
    <div className="workspace-content">
      <ActiveStage instance={selected} launchMemory={launchMemory} onOpenEditor={onOpenEditor} />

      <QuickSwitch
        instances={instances}
        selectedId={selected.id}
        onSelectInstance={onSelectInstance}
        onCreateInstance={onCreateInstance}
        onBrowseInstances={() => onNavigate('Instances')}
        onConfigureInstance={id => onOpenEditor(id)}
      />

      <div className="home-lower-grid">
        <PopularModpacks active={active} onOpenPack={onOpenPack} onBrowseAll={() => onNavigate('Modpacks')} />

        <Noticeboard
          readUpdates={readUpdates}
          onMarkArticleRead={onMarkArticleRead}
          onMarkAllRead={onMarkAllUpdatesRead}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
