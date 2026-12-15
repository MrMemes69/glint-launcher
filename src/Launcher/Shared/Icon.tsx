import type { ReactNode } from 'react';

export type IconName =
  | 'play'
  | 'grid'
  | 'box'
  | 'download'
  | 'settings'
  | 'plus'
  | 'chevron'
  | 'search'
  | 'close'
  | 'check'
  | 'folder'
  | 'copy'
  | 'edit'
  | 'clock'
  | 'news'
  | 'book'
  | 'home'
  | 'external'
  | 'sliders'
  | 'layers'
  | 'cpu'
  | 'memory'
  | 'tag'
  | 'sort'
  | 'shield'
  | 'user'
  | 'terminal'
  | 'refresh'
  | 'save'
  | 'trash'
  | 'monitor';

const iconPaths: Record<IconName, string> = {
  play: 'M7 4.75v14.5L19 12 7 4.75Z',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  box: 'm12 3 8.5 4.75v8.5L12 21l-8.5-4.75v-8.5Zm0 18V12M3.5 7.75 12 12l8.5-4.25',
  download: 'M12 3.5v11.5m-4.5-4.5L12 15l4.5-4.5M4.5 17.5v2.5h15v-2.5',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-2.1a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V19a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 17.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm9.5 6 6 6-6 6',
  search: 'M19.5 19.5 15 15m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  close: 'm6.5 6.5 11 11M6.5 17.5l11-11',
  check: 'm5 12.5 4.2 4.2L19 7',
  folder: 'M3.5 6.5h6.2l2 2.5h8.8v10.5h-17ZM3.5 9V5h5.8l1.8 2H20.5v2',
  copy: 'M8.5 8.5h11.5V20H8.5ZM15.5 8.5V4H4v11.5h4.5',
  edit: 'm14.5 4.5 5 5M4.5 19.5l4.2-.8L19.5 8l-3.5-3.5L5.3 15.3Z',
  clock: 'M12 7.5v4.5l3 1.8M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  news: 'M4.5 4h15v16h-15ZM8 8h8M8 12h3.5v3.5H8ZM14 12h2M14 15.5h2M8 18h8',
  book: 'M12 5.5C9.2 3.8 5.5 3.8 3 4.8v14c2.5-1 6.2-1 9 .8 2.8-1.8 6.5-1.8 9-.8v-14c-2.5-1-6.2-1-9 .7Zm0 0v14.2M6 9h3.5M6 12.5h3.5M14.5 9H18M14.5 12.5H18',
  home: 'm3.5 10.5 8.5-7 8.5 7M5.5 9.2v11.3h13V9.2M9.5 20.5v-6h5v6',
  external: 'M13.5 5.5h5v5m0-5-8.5 8.5m6.5.5v4.5h-11v-11H10',
  sliders: 'M5.5 4v4.5m0 3.5v8M12 4v9.5m0 3.5v3m6.5-16v2.5m0 3.5v10M3.5 8.5h4m2.5 5h4m2.5-7h4',
  layers: 'm12 3.5 8.5 4.5-8.5 4.5-8.5-4.5Zm-8.5 8.5 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5L20.5 16',
  cpu: 'M6.5 6.5h11v11h-11zM9.5 9.5h5v5h-5zM9.5 3.5v3m5-3v3m-5 11v3m5-3v3m-11-11h3m-3 5h3m11-5h3m-3 5h3',
  memory: 'M3.5 6.5h17v10.5h-17zM7.5 9.5v4.5m4.5-4.5v4.5m4.5-4.5v4.5M6.5 17v3m3.7-3v3m3.6-3v3m3.7-3v3',
  tag: 'M3.5 4h7.2l9.3 9.3-6.7 6.7L4 10.7Zm4 4h.01',
  sort: 'M4 6.5h14M4 12h10M4 17.5h6m6.5-2.5 2.5 2.5 2.5-2.5m-2.5-4.5v7',
  shield: 'm12 3.5 7.5 2.8v5.5c0 4.8-7.5 8.7-7.5 8.7s-7.5-3.9-7.5-8.7V6.3Zm-3.2 8.8 2.4 2.4 4.4-4.8',
  user: 'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 20.5v-1.8a7.5 7.5 0 0 1 15 0v1.8',
  terminal: 'M3.5 4.5h17v15h-17Zm4 4.5 2.8 3-2.8 3m5.5 0h3.8',
  refresh: 'M19.5 8.5A7.8 7.8 0 0 0 6 6.2L3.5 9m0-5.5V9H9m-4.5 6.5A7.8 7.8 0 0 0 18 17.8l2.5-2.8m0 5.5V15H15',
  save: 'M4.5 3.5h12l4 4v13h-16Zm3 0v5.5h9v-5.5M7.5 20.5v-7.5h9v7.5',
  trash: 'M4 6.5h16M9.5 6.5V4h5v2.5M6 6.5l1 13.5h10l1-13.5M10 10.5v6m4-6v6',
  monitor: 'M3.5 4.5h17v12h-17ZM8.5 20h7M12 16.5V20',
};

export function IconLabel({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <Icon name={icon} className="h-3.5 w-3.5 text-current" />
      <span>{children}</span>
    </span>
  );
}

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
