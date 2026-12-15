import type { ActivityLog } from '../../../types/launcher';
import { Icon } from '../../Shared/Icon';

interface ActivityProps {
  logs: ActivityLog[];
  onClearHistory: () => void;
  onGoHome: () => void;
  onBrowseModpacks: () => void;
}

export function Activity({ logs, onClearHistory, onGoHome, onBrowseModpacks }: ActivityProps) {
  return (
    <div className="workspace-content">
      <div className="section-header">
        <div className="flex items-baseline gap-2.5">
          <h2>Recent activity</h2>
          <span className="font-mono text-xs tabular-nums text-[var(--muted)]">
            {logs.length} {logs.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {logs.length > 0 && (
          <button type="button" onClick={onClearHistory} className="flint-action">
            <Icon name="trash" className="h-3.5 w-3.5" />
            Clear history
          </button>
        )}
      </div>

      {logs.length ? (
        <div className="activity-list" aria-label="Session activity">
          {logs.map(log => (
            <div key={log.id} className="activity-row">
              <span className="notice-icon notice-icon-guide">
                <Icon name={log.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold">{log.name}</p>
                <p className="mt-1 break-words text-sm text-[var(--muted)]">{log.detail}</p>
              </div>
              <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--muted)]">{log.time}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="pack-empty">
          <Icon name="clock" />
          <h2>No activity yet</h2>
          <p>Launches, modpack additions, and configuration changes will appear here.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button className="flint-action flint-primary" onClick={onGoHome}>
              Go to Home
            </button>
            <button className="flint-action" onClick={onBrowseModpacks}>
              Browse modpacks <Icon name="chevron" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
