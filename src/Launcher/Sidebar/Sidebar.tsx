import { VisualsSidebarSection } from '../../../Visuals';
import { launcherPages } from '../../data/instances';
import type { Instance, LauncherPageId } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { QuickInstanceList } from './QuickInstanceList';
import { SidebarNav } from './SidebarNav';

interface SidebarProps {
  activeView: LauncherPageId;
  instances: Instance[];
  selectedInstanceId: string;
  activityCount: number;
  onNavigate: (page: LauncherPageId) => void;
  onSelectInstance: (id: string) => void;
  onLaunchInstance: (id: string) => void;
  onCreateInstance: () => void;
  onOpenAccount: () => void;
}

export function Sidebar({
  activeView,
  instances,
  selectedInstanceId,
  activityCount,
  onNavigate,
  onSelectInstance,
  onLaunchInstance,
  onCreateInstance,
  onOpenAccount,
}: SidebarProps) {
  const primaryPages = launcherPages.slice(0, 3);
  const systemPages = launcherPages.slice(3);

  return (
    <aside className="flint-sidebar">
      <div className="rail-brand-zone">
        <button
          type="button"
          className="flint-brand"
          onClick={() => onNavigate('Play')}
          aria-label="Glint home"
          title="Glint"
        >
          <span className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="#e4bd85" d="m13 1 6 7-3 4 5 5-9 6-9-6 4-7 3 3Z" />
              <path fill="#a47e50" d="m12 7 2 4-3 6 5 1-4 3-6-5 3-3 1 2Z" />
            </svg>
          </span>
          <span className="brand-copy">
            <span className="brand-title">Glint</span>
            <span className="brand-sub">Minecraft Launcher</span>
          </span>
        </button>
      </div>

      <div className="rail-scroll">
        <SidebarNav
          label="Launcher navigation"
          pages={primaryPages}
          activeView={activeView}
          badges={{ Instances: instances.length }}
          onNavigate={onNavigate}
        />

        <div className="rail-divider" role="separator" />

        <QuickInstanceList
          instances={instances}
          selectedId={selectedInstanceId}
          onSelect={onSelectInstance}
          onLaunch={onLaunchInstance}
          onCreate={onCreateInstance}
          onViewAll={() => onNavigate('Instances')}
        />

        <div className="rail-divider" role="separator" />

        <SidebarNav
          label="System navigation"
          pages={systemPages}
          activeView={activeView}
          badges={activityCount > 0 ? { Activity: activityCount } : {}}
          onNavigate={onNavigate}
        />

        <VisualsSidebarSection
          active={activeView === 'Visuals'}
          onSelect={() => onNavigate('Visuals')}
        />
      </div>

      <div className="rail-footer">
        <button
          type="button"
          className="profile-card"
          onClick={onOpenAccount}
          aria-label="Steve, local profile"
          title="Steve · Local profile"
        >
          <span className="profile-avatar">S</span>
          <span className="profile-meta">
            <strong>Steve</strong>
            <span>Local profile</span>
          </span>
          <Icon name="chevron" className="profile-chevron h-4 w-4 text-[var(--muted)]" />
        </button>
      </div>
    </aside>
  );
}
