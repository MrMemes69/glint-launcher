import type { LauncherPageId } from '../../types/launcher';
import { Icon, type IconName } from '../Shared/Icon';

interface SidebarNavProps {
  label: string;
  pages: readonly { id: LauncherPageId; title: string; icon: IconName }[];
  activeView: LauncherPageId;
  badges?: Partial<Record<LauncherPageId, number>>;
  onNavigate: (page: LauncherPageId) => void;
}

export function SidebarNav({ label, pages, activeView, badges = {}, onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label={label} className="flint-navigation">
      {pages.map(page => {
        const badge = badges[page.id];
        return (
          <button
            key={page.id}
            onClick={() => onNavigate(page.id)}
            aria-label={page.title}
            aria-current={activeView === page.id ? 'page' : undefined}
          >
            <span className="rail-slot">
              <Icon name={page.icon} className="h-[17px] w-[17px]" />
            </span>
            <span>{page.title}</span>
            {badge !== undefined && <small>{badge}</small>}
          </button>
        );
      })}
    </nav>
  );
}
