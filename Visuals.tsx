import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type VisualNodeLevel = 0 | 1 | 2 | 3 | 4;

export type VisualNodeCategory = 'entry' | 'shell' | 'views' | 'editor' | 'shared';

export type VisualNodeKind =
  | 'config'
  | 'server'
  | 'entry'
  | 'shell'
  | 'view'
  | 'modal'
  | 'component'
  | 'data'
  | 'service'
  | 'types'
  | 'util'
  | 'assets';

export type VisualEdgeKind = 'hierarchy' | 'import' | 'api';

export const PREVIEW_KINDS = [
  'boot-config',
  'api-proxy',
  'data-contract',
  'shell-root',
  'visuals-view',
  'sidebar',
  'sidebar-nav',
  'quick-instances',
  'main-content',
  'launch-dock',
  'instance-picker',
  'home-page',
  'active-stage',
  'quick-switch',
  'popular-modpacks',
  'noticeboard',
  'article-dialog',
  'instances-page',
  'instance-grid',
  'instance-row',
  'modpacks-page',
  'catalog-browser',
  'pack-details-modal',
  'activity-page',
  'settings-page',
  'instance-editor-modal',
  'editor-general-tab',
  'editor-version-tab',
  'editor-java-tab',
  'editor-content-tab',
  'editor-extra-tab',
  'launch-dialog-modal',
  'account-dialog-modal',
  'shared-modal',
  'shared-memory-dial',
  'shared-toggle',
  'shared-toast',
  'shared-visual-atom',
] as const;

export type VisualPreviewKind = (typeof PREVIEW_KINDS)[number];

export interface VisualNode {
  id: string;
  label: string;
  path: string;
  folder: string;
  level: VisualNodeLevel;
  category: VisualNodeCategory;
  kind: VisualNodeKind;
  summary: string;
  whereSeen: string;
  previewKind: VisualPreviewKind;
  previewCaption: string;
  uiParts: string[];
  propsAndState: string[];
  exportsList: string[];
  replicationTip: string;
}

export interface VisualEdge {
  id: string;
  from: string;
  to: string;
  kind: VisualEdgeKind;
  label?: string;
}

export interface VisualFolderGroup {
  id: string;
  label: string;
  path: string;
  level: VisualNodeLevel;
  nodeIds: string[];
}

export interface PositionedNode extends VisualNode {
  x: number;
  y: number;
  width: number;
  height: number;
  groupId: string;
}

export interface PositionedGroup extends VisualFolderGroup {
  x: number;
  y: number;
  width: number;
  height: number;
  collapsed: boolean;
  visibleNodeCount: number;
}

export interface GraphLayoutResult {
  nodes: PositionedNode[];
  groups: PositionedGroup[];
  edges: Array<VisualEdge & { x1: number; y1: number; x2: number; y2: number; dimmed: boolean; highlighted: boolean }>;
  width: number;
  height: number;
  levelColumns: Array<{ level: VisualNodeLevel; title: string; subtitle: string; x: number; width: number }>;
}

export const LEVEL_META: Record<VisualNodeLevel, { short: string; title: string; subtitle: string; accent: string }> = {
  0: {
    short: 'L0',
    title: 'Entry & Runtime',
    subtitle: 'Build config, Express server & DOM root',
    accent: '#9ec5e8',
  },
  1: {
    short: 'L1',
    title: 'App Root',
    subtitle: 'Top-level state & root architecture view',
    accent: '#e4bd85',
  },
  2: {
    short: 'L2',
    title: 'Shell & Dialogs',
    subtitle: 'Sidebar, MainContent, LaunchDock & modals',
    accent: '#e4bd85',
  },
  3: {
    short: 'L3',
    title: 'Views & Sub-panels',
    subtitle: 'Pages, catalog panes & editor tabs',
    accent: '#7ed495',
  },
  4: {
    short: 'L4',
    title: 'Shared, Data & Services',
    subtitle: 'Reusable UI, stores, APIs, types & utils',
    accent: '#c5b4e3',
  },
};

export const CATEGORY_LABELS: Record<'all' | VisualNodeCategory, string> = {
  all: 'All layers',
  entry: 'Entry & Server',
  shell: 'Shell & Modals',
  views: 'Pages & Views',
  editor: 'Editor Tabs',
  shared: 'Shared & Data',
};

export const ARCHITECTURE_NODES: VisualNode[] = [
  // L0 — Entry & Runtime
  {
    id: 'package-json',
    label: 'package.json',
    path: 'package.json',
    folder: '/',
    level: 0,
    category: 'entry',
    kind: 'config',
    summary: 'Project manifest defining React 19, Vite 8, Tailwind v4, Express, TypeScript, and dev/build/lint scripts.',
    whereSeen: 'Non-UI project root · Read by npm/Node when you run dev, build, or lint.',
    previewKind: 'boot-config',
    previewCaption: 'Project Manifest & npm Scripts',
    uiParts: [
      '"dev": "tsx server.ts" boots Express + Vite middleware on port 3000',
      '"build": "vite build" bundles client assets into dist/',
      '"lint": "tsc --noEmit" typechecks the whole app',
      'Runtime dependencies: react, react-dom, express, dotenv, lucide-react',
    ],
    propsAndState: ['Pure JSON config — no React state or UI rendering'],
    exportsList: ['dev: tsx server.ts', 'build: vite build', 'lint: tsc --noEmit'],
    replicationTip: 'Create this first and run npm install to install react, vite, tailwindcss, lucide-react, and express.',
  },
  {
    id: 'vite-config',
    label: 'vite.config.ts',
    path: 'vite.config.ts',
    folder: '/',
    level: 0,
    category: 'entry',
    kind: 'config',
    summary: 'Configures React plugin, Tailwind CSS v4 Vite plugin, @/ root alias, and static asset copying on build.',
    whereSeen: 'Non-UI build config · Imported automatically by Vite in dev (server.ts) and vite build.',
    previewKind: 'boot-config',
    previewCaption: 'Vite Plugins & Path Alias',
    uiParts: [
      'Plugins: @vitejs/plugin-react + @tailwindcss/vite',
      'Resolve alias: "@" points to workspace root "." so root Visuals.tsx works seamlessly',
      'Builds client SPA out to dist/ for Express production serving',
    ],
    propsAndState: ['Pure Vite defineConfig() — no runtime UI'],
    exportsList: ['defineConfig', '@ alias -> .'],
    replicationTip: 'Set resolve.alias["@"] to "." so root files like Visuals.tsx resolve cleanly.',
  },
  {
    id: 'tsconfig',
    label: 'tsconfig.json',
    path: 'tsconfig.json',
    folder: '/',
    level: 0,
    category: 'entry',
    kind: 'config',
    summary: 'TypeScript bundler config targeting ES2022 + react-jsx with @/* path mapping.',
    whereSeen: 'Non-UI compiler config · Checked whenever tsc --noEmit runs.',
    previewKind: 'boot-config',
    previewCaption: 'TypeScript Compiler Rules',
    uiParts: [
      'jsx: "react-jsx" (no manual React default import needed)',
      'moduleResolution: "bundler" + strict: true',
      'paths: { "@/*": ["./*"] } matching vite.config.ts',
    ],
    propsAndState: ['Pure JSON config — read by tsc & IDE language server'],
    exportsList: ['jsx: react-jsx', '@/* -> ./*'],
    replicationTip: 'Keep moduleResolution: "bundler" and paths["@/*"] synced with vite.config.ts.',
  },
  {
    id: 'server-ts',
    label: 'server.ts',
    path: 'server.ts',
    folder: '/',
    level: 0,
    category: 'entry',
    kind: 'server',
    summary: 'Express server on port 3000 providing CurseForge Core API proxy endpoints and mounting Vite dev middleware.',
    whereSeen: 'Backend process (port 3000) · Serves the SPA and handles every /api/curseforge/* request.',
    previewKind: 'api-proxy',
    previewCaption: 'Express Server & CurseForge Proxy',
    uiParts: [
      'GET /api/curseforge/status — validates CURSEFORGE_API_KEY without exposing it',
      'GET /api/curseforge/meta — returns Minecraft versions & modpack categories',
      'GET /api/curseforge/search — forwards query/loader/version/page filters',
      'GET /api/curseforge/mods/:modId/files — loads available release files',
      'GET /api/curseforge/mods/:modId/files/:fileId/download — streams .zip from *.forgecdn.net',
      'Mounts vite.middlewares in dev or serves dist/index.html in production',
    ],
    propsAndState: ['Reads process.env.CURSEFORGE_API_KEY; validates numeric IDs and CDN hostnames'],
    exportsList: ['/api/curseforge/status', '/api/curseforge/meta', '/api/curseforge/search', 'Vite SSR/SPA middleware'],
    replicationTip: 'Run via tsx server.ts in dev; proxies CurseForge API calls so CURSEFORGE_API_KEY stays server-side.',
  },
  {
    id: 'index-html',
    label: 'index.html',
    path: 'index.html',
    folder: '/',
    level: 0,
    category: 'entry',
    kind: 'entry',
    summary: 'Browser entry document containing #root mount point, favicon, metadata, and module script to /src/main.tsx.',
    whereSeen: 'First document loaded in the browser at / before React mounts.',
    previewKind: 'boot-config',
    previewCaption: 'HTML Document Shell',
    uiParts: [
      '<title> and <meta> tags + Google Fonts (Outfit, Plus Jakarta Sans, JetBrains Mono)',
      '<div id="root"></div> mount container',
      '<script type="module" src="/src/main.tsx"> entry point',
    ],
    propsAndState: ['Static HTML host page'],
    exportsList: ['div#root', 'script[src="/src/main.tsx"]'],
    replicationTip: 'Minimal HTML shell with <div id="root"></div> and Vite module entry.',
  },
  {
    id: 'src-main',
    label: 'main.tsx',
    path: 'src/main.tsx',
    folder: 'src/',
    level: 0,
    category: 'entry',
    kind: 'entry',
    summary: 'Mounts <Launcher /> inside React.StrictMode into #root and loads global styles.',
    whereSeen: 'Client JS entry · Runs once on page load to mount the entire React tree.',
    previewKind: 'boot-config',
    previewCaption: 'React Root Mount',
    uiParts: [
      'Imports ./index.css so all Tailwind layers & CSS variables load first',
      'Calls createRoot(document.getElementById("root")!).render(<StrictMode><Launcher /></StrictMode>)',
    ],
    propsAndState: ['Stateless bootstrap script'],
    exportsList: ['ReactDOM.createRoot'],
    replicationTip: 'Connects index.html to Launcher.tsx and imports src/index.css.',
  },
  {
    id: 'src-css',
    label: 'index.css',
    path: 'src/index.css',
    folder: 'src/',
    level: 0,
    category: 'entry',
    kind: 'config',
    summary: 'Imports Tailwind v4 and defines the Glint dark design tokens, sidebar rail, active stage, grids, and dock CSS.',
    whereSeen: 'Global stylesheet applied across every view, modal, card, and button.',
    previewKind: 'boot-config',
    previewCaption: 'Theme Tokens & Shell CSS Classes',
    uiParts: [
      'CSS variables: --canvas, --panel, --inset, --gold (#e4bd85), --green (#7ed495), --line',
      'Desktop/mobile layout grid: .flint-shell, .flint-sidebar, .flint-workspace, .launch-dock',
      'Component primitives: .flint-action, .flint-primary, .active-stage, .pack-card, .view-toggle',
    ],
    propsAndState: ['Pure CSS tokens & responsive media queries (58rem mobile/desktop breakpoint)'],
    exportsList: ['.flint-shell', '.flint-sidebar', '.workspace-scroll', '.launch-dock', 'CSS custom properties'],
    replicationTip: 'Define palette variables (--sidebar, --canvas, --panel, --gold, --green) and responsive shell grid rules.',
  },

  // L1 — App Root
  {
    id: 'launcher',
    label: 'Launcher.tsx',
    path: 'src/Launcher/Launcher.tsx',
    folder: 'src/Launcher/',
    level: 1,
    category: 'shell',
    kind: 'shell',
    summary: 'Central state orchestrator holding active view, instances, memory, preferences, activity logs, overlays, and toasts.',
    whereSeen: 'The whole application frame · Always mounted as the single top-level React component.',
    previewKind: 'shell-root',
    previewCaption: 'Full App Frame & State Owner',
    uiParts: [
      'Left column: <Sidebar /> rail (Glint brand header, navigation, quick instances, Visuals, Steve profile footer)',
      'Right workspace: <MainContent /> scrollable area + pinned bottom <LaunchDock />',
      'Conditional modals above everything: <InstanceEditor />, <LaunchDialog />, <AccountDialog />',
      'Floating bottom-right <ToastNotification /> banner for save/duplicate/delete feedback',
    ],
    propsAndState: [
      'Owns localStorage-backed state: view, instances, selectedId, memory, checks, libraryView, preferences, logs, readUpdates',
      'Owns transient UI state: overlay ("create" | "edit" | "launch" | "account" | null), editingId, editorTab, notice',
    ],
    exportsList: ['Launcher'],
    replicationTip: 'Holds all persistent localStorage state and passes callbacks down to Sidebar, MainContent, LaunchDock, and modals.',
  },
  {
    id: 'visuals-root',
    label: 'Visuals.tsx',
    path: 'Visuals.tsx',
    folder: '/',
    level: 1,
    category: 'shell',
    kind: 'view',
    summary: 'Self-contained root file containing both the sidebar Visuals section button and this interactive architecture graph.',
    whereSeen: 'Two places: the "Visuals" section at the bottom of the Sidebar, and this entire workspace screen when clicked.',
    previewKind: 'visuals-view',
    previewCaption: 'Visuals Page + Sidebar Button',
    uiParts: [
      'VisualsSidebarSection: divider + "VISUALS" label + "Visuals" nav button below Settings',
      'Header bar with Graph / Folder Tree / Build Order mode toggle',
      'Search input + layer filter buttons + edge type filter',
      'Interactive 5-column pan/zoom node graph (left) + live UI Blueprint Inspector (right)',
    ],
    propsAndState: [
      'VisualsSidebarSection props: active, onSelect',
      'Visuals local state: viewMode, query, category, edgeFilter, selectedId, hoveredId, isolateSelected, collapsedGroups, zoom, pan',
    ],
    exportsList: ['VisualsSidebarSection', 'Visuals', 'default'],
    replicationTip: 'Drop this single file in the project root; it uses only React and imports nothing else in the repo.',
  },

  // L2 — Shell Regions & Modals
  {
    id: 'sidebar',
    label: 'Sidebar.tsx',
    path: 'src/Launcher/Sidebar/Sidebar.tsx',
    folder: 'src/Launcher/Sidebar/',
    level: 2,
    category: 'shell',
    kind: 'shell',
    summary: 'Left navigation rail combining Glint brand header, primary/system nav groups, quick instances, Visuals section, and profile button.',
    whereSeen: 'Fixed 236px left column across the entire app (collapses to a compact 72px icon strip on mobile <= 58rem).',
    previewKind: 'sidebar',
    previewCaption: 'Left Navigation Rail',
    uiParts: [
      'Glint brand emblem button ("Glint" / "Minecraft Launcher") jumping back to Home',
      'Primary nav: Home, Instances (with count), Modpacks',
      '"Your instances" compact list (hidden on narrow mobile)',
      'System nav: Activity (with event badge), Settings + VisualsSidebarSection',
      'Bottom profile card ("Steve · Local profile") opening AccountDialog',
    ],
    propsAndState: [
      'Props: activeView, instances, selectedInstanceId, activityCount, onNavigate, onSelectInstance, onLaunchInstance, onCreateInstance, onOpenAccount',
      'Stateless layout wrapper',
    ],
    exportsList: ['Sidebar'],
    replicationTip: 'Composes SidebarNav, QuickInstanceList, and VisualsSidebarSection inside <aside className="flint-sidebar">.',
  },
  {
    id: 'main-content',
    label: 'MainContent.tsx',
    path: 'src/Launcher/MainContent/MainContent.tsx',
    folder: 'src/Launcher/MainContent/',
    level: 2,
    category: 'shell',
    kind: 'shell',
    summary: 'Main viewport router switching between Home, Instances, Modpacks (kept mounted), Activity, Settings, and Visuals.',
    whereSeen: 'Center scrollable viewport above LaunchDock · Swaps content when you click any sidebar item.',
    previewKind: 'main-content',
    previewCaption: 'Workspace Page Router + Pack Modal',
    uiParts: [
      '<main className="workspace-scroll"> housing the active page',
      '<Modpacks /> wrapped in <div hidden={view !== "Modpacks"}> so live API search filters survive tab switches',
      'Conditional pages: Home, Instances, Activity, Settings, or Visuals',
      'Renders <PackDetails /> modal whenever selectedPack state is non-null',
    ],
    propsAndState: [
      'Props: view, instances, selected, launchMemory, libraryView, logs, preferences, checks + action callbacks',
      'Local state: selectedPack (ModpackSelection | null) + scroll-to-top ref on view change',
    ],
    exportsList: ['MainContent'],
    replicationTip: 'Keeps Modpacks mounted via hidden={view !== "Modpacks"} so search state survives tab switches; also hosts PackDetails modal.',
  },
  {
    id: 'launch-dock',
    label: 'LaunchDock.tsx',
    path: 'src/Launcher/LaunchDock/LaunchDock.tsx',
    folder: 'src/Launcher/LaunchDock/',
    level: 2,
    category: 'shell',
    kind: 'shell',
    summary: 'Persistent bottom bar displaying active instance artwork, instance switcher popover, quick edit button, and Play CTA.',
    whereSeen: 'Pinned across the bottom of the workspace on every screen so you can launch Minecraft from anywhere.',
    previewKind: 'launch-dock',
    previewCaption: 'Persistent Bottom Launch Bar',
    uiParts: [
      'Left: 44x44 square box showing the active instance pixel block emblem',
      'Middle: "ACTIVE INSTANCE" label + <InstancePicker /> button + specs line ("Fabric 1.21.4 · 4 GB RAM · Last played...")',
      'Right action strip: Mods, Worlds, Configure buttons + vertical divider + solid green "Play" button',
    ],
    propsAndState: [
      'Props: instances, selected, launchMemory, onSelectInstance, onManageInstances, onOpenEditor, onLaunch',
      'Stateless bar delegating dropdown state to InstancePicker',
    ],
    exportsList: ['LaunchDock'],
    replicationTip: 'Pinned below MainContent inside .flint-workspace so you can launch from any view.',
  },
  {
    id: 'instance-editor',
    label: 'InstanceEditor.tsx',
    path: 'src/Launcher/InstanceEditor/InstanceEditor.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 2,
    category: 'editor',
    kind: 'modal',
    summary: 'Tabbed modal dialog for creating or editing a Minecraft instance across 9 configuration tabs.',
    whereSeen: 'Wide centered modal overlay · Opens when clicking "New instance", "Configure", or "Edit" anywhere in the app.',
    previewKind: 'instance-editor-modal',
    previewCaption: 'Wide 2-Column Tabbed Dialog',
    uiParts: [
      'Header: "Edit instance" or "Add an instance" + [X] close button',
      'Live preview banner: block emblem + live name + version/loader/RAM summary',
      'Left 164px tab list (9 tabs): General, Game version, Mods & packs, Worlds & files, Java & memory, Launch, Console & logs, Advanced, Import / export',
      'Right form panel rendering the active tab component + validation errors',
      'Sticky footer: "Unsaved changes" status + Cancel + green "Save changes" (or Discard confirmation bar)',
    ],
    propsAndState: [
      'Props: initial?, instances, globalMemory, startTab?, save(), close()',
      'Local state: draft (Instance copy), tab, error, dirty, discardPrompt',
    ],
    exportsList: ['InstanceEditor'],
    replicationTip: 'Manages local draft Instance state inside Modal and delegates each section to specialized tab components.',
  },
  {
    id: 'launch-dialog',
    label: 'LaunchDialog.tsx',
    path: 'src/Launcher/LaunchDialog/LaunchDialog.tsx',
    folder: 'src/Launcher/LaunchDialog/',
    level: 2,
    category: 'shell',
    kind: 'modal',
    summary: 'Simulated pre-launch verification checklist and game startup sequence modal with live progress bar.',
    whereSeen: 'Centered modal overlay · Opens whenever you click any green "Play" button (LaunchDock, Instances, or Sidebar).',
    previewKind: 'launch-dialog-modal',
    previewCaption: 'Pre-Launch Progress Modal',
    uiParts: [
      'Title bar: "Launching <Name>" switching to "Session active" at 100%',
      'Instance summary box: block emblem + name + loader/version/RAM',
      'Status label + percentage counter + animated green progress bar (0% -> 100%)',
      '3-step checklist (Java runtime, Loader resolution, Starting client) with green checkmarks',
      'Footer: "Cancel launch" while loading, or "Minimize to launcher" + red "Stop session" when running',
    ],
    propsAndState: [
      'Props: instance, memory, checks, reducedMotion, onStarted(), close()',
      'Local state: stepIndex (advances every 460ms via setTimeout; calls onStarted once complete)',
    ],
    exportsList: ['LaunchDialog'],
    replicationTip: 'Runs timed checklist steps and invokes onStarted() to update last-played timestamp and Activity log.',
  },
  {
    id: 'account-dialog',
    label: 'AccountDialog.tsx',
    path: 'src/Launcher/AccountDialog/AccountDialog.tsx',
    folder: 'src/Launcher/AccountDialog/',
    level: 2,
    category: 'shell',
    kind: 'modal',
    summary: 'Profile details modal explaining local offline profile storage and desktop authentication broker.',
    whereSeen: 'Compact centered modal · Opens from the bottom-left "Steve · Local profile" sidebar button or Settings → Accounts → Details.',
    previewKind: 'account-dialog-modal',
    previewCaption: 'Compact Profile Dialog',
    uiParts: [
      'Modal title bar: "Hello, Steve." + [X]',
      'Identity line: "Steve · Local profile"',
      'Short paragraph explaining local storage & desktop Microsoft auth broker',
      'Full-width solid gold "Done" button',
    ],
    propsAndState: ['Props: onClose() · Stateless wrapper around Shared/Modal.tsx'],
    exportsList: ['AccountDialog'],
    replicationTip: 'Simple wrapper around Shared/Modal.tsx triggered from Sidebar footer or Settings.',
  },

  // L3 — Sidebar & Dock Subcomponents
  {
    id: 'sidebar-nav',
    label: 'SidebarNav.tsx',
    path: 'src/Launcher/Sidebar/SidebarNav.tsx',
    folder: 'src/Launcher/Sidebar/',
    level: 3,
    category: 'shell',
    kind: 'component',
    summary: 'Reusable sidebar navigation button list with active page indicator and optional numeric count badges.',
    whereSeen: 'Rendered twice inside Sidebar: top group (Home, Instances, Modpacks) and lower group (Activity, Settings).',
    previewKind: 'sidebar-nav',
    previewCaption: 'Vertical Nav Button Group',
    uiParts: [
      '<nav aria-label> stack of full-width buttons',
      'Fixed 24px icon slot + page label (hidden on mobile icon rail) + optional right-aligned count (e.g. Instances count)',
      'Active row highlighted with gold accent & aria-current="page"',
    ],
    propsAndState: ['Props: label, pages[], activeView, badges?, onNavigate(page)'],
    exportsList: ['SidebarNav'],
    replicationTip: 'Renders <nav className="flint-navigation"> buttons with aria-current="page" on activeView.',
  },
  {
    id: 'quick-instance-list',
    label: 'QuickInstanceList.tsx',
    path: 'src/Launcher/Sidebar/QuickInstanceList.tsx',
    folder: 'src/Launcher/Sidebar/',
    level: 3,
    category: 'shell',
    kind: 'component',
    summary: 'Compact sidebar list of up to 5 instances with hover play triggers and Create Instance shortcut.',
    whereSeen: 'Middle section of Sidebar (desktop only; hidden below 58rem width).',
    previewKind: 'quick-instances',
    previewCaption: 'Sidebar Quick-Launch List',
    uiParts: [
      'Section header: "YOUR INSTANCES" + [+] icon button',
      'Up to 5 compact rows: block emblem + instance name + version (or green check if selected) + hover Play button',
      '"+ Create instance" action row (+ "View all N" link when > 5 instances)',
    ],
    propsAndState: ['Props: instances, selectedId, onSelect, onLaunch, onCreate, onViewAll'],
    exportsList: ['QuickInstanceList'],
    replicationTip: 'Hidden on narrow viewports via .rail-instances CSS; links directly to select, launch, or create instances.',
  },
  {
    id: 'instance-picker',
    label: 'InstancePicker.tsx',
    path: 'src/Launcher/LaunchDock/InstancePicker.tsx',
    folder: 'src/Launcher/LaunchDock/',
    level: 3,
    category: 'shell',
    kind: 'component',
    summary: 'Searchable popover dropdown inside LaunchDock for switching the active launch target.',
    whereSeen: 'Inside LaunchDock · Clicking the active instance selector opens a floating menu upward above the bottom bar.',
    previewKind: 'instance-picker',
    previewCaption: 'Upward Searchable Dropdown',
    uiParts: [
      'Trigger button showing selected instance name + up/down chevron',
      'Popover panel above dock: header ("Choose your instance" + total count) + search combobox input',
      'Scrollable listbox of instances (emblem, name, version · loader, green "Selected" mark)',
      'Footer link: "Manage instances >"',
    ],
    propsAndState: [
      'Props: instances, selected, onChange(id), onManage()',
      'Local state: open (boolean), query, activeIndex (keyboard ArrowUp/Down/Enter + Escape/outside-click)',
    ],
    exportsList: ['InstancePicker'],
    replicationTip: 'Uses outside-click & Escape key listeners to close cleanly.',
  },

  // L3 — Home View & Widgets
  {
    id: 'home-view',
    label: 'Home.tsx',
    path: 'src/Launcher/MainContent/Home/Home.tsx',
    folder: 'src/Launcher/MainContent/Home/',
    level: 3,
    category: 'views',
    kind: 'view',
    summary: 'Home dashboard combining ActiveStage hero banner, QuickSwitch shelf, PopularModpacks, and Noticeboard.',
    whereSeen: 'Default landing screen ("Home" in sidebar) inside MainContent.',
    previewKind: 'home-page',
    previewCaption: 'Home Dashboard Grid',
    uiParts: [
      'Top full-width <ActiveStage /> biome hero banner for the selected instance',
      'Middle 4-card <QuickSwitch /> shelf for fast switching',
      'Bottom 2-column split (.home-lower-grid): <PopularModpacks /> feed on left, <Noticeboard /> news card on right',
    ],
    propsAndState: [
      'Props: active, instances, selected, launchMemory, readUpdates + navigation/editor callbacks',
      'Pure layout composition — delegates all local state to its 4 child sections',
    ],
    exportsList: ['Home'],
    replicationTip: 'Pure layout composition of the four Home sub-folders inside .workspace-content.',
  },
  {
    id: 'active-stage',
    label: 'ActiveStage.tsx',
    path: 'src/Launcher/MainContent/Home/ActiveStage/ActiveStage.tsx',
    folder: 'src/Launcher/MainContent/Home/ActiveStage/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Hero banner displaying the selected instance backdrop, emblem, loader/RAM specs, and quick-edit shortcuts.',
    whereSeen: 'Top hero banner of the Home page.',
    previewKind: 'active-stage',
    previewCaption: 'Selected Instance Hero Banner',
    uiParts: [
      'Full-bleed biome photo background (<InstanceArtwork />) behind a dark gradient scrim',
      'Left lockup: 56px block emblem + gold kicker ("ARMED IN LAUNCH BAR · Group") + bold instance title + specs line',
      'Right action buttons: "Mods", "Worlds", and "Configure" opening InstanceEditor directly to those tabs',
    ],
    propsAndState: ['Props: instance, launchMemory, onOpenEditor(id, tab?) · Stateless'],
    exportsList: ['ActiveStage'],
    replicationTip: 'Renders InstanceArtwork backdrop behind a dark gradient scrim for readable text contrast.',
  },
  {
    id: 'quick-switch',
    label: 'QuickSwitch.tsx',
    path: 'src/Launcher/MainContent/Home/QuickSwitch/QuickSwitch.tsx',
    folder: 'src/Launcher/MainContent/Home/QuickSwitch/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: '4-card horizontal shelf for one-click instance switching and opening instance settings.',
    whereSeen: 'Directly beneath the ActiveStage banner on the Home page.',
    previewKind: 'quick-switch',
    previewCaption: '4-Card Horizontal Instance Shelf',
    uiParts: [
      'Header row: "Quick switch" title + "+ New instance" & "All instances >" links',
      '4-column responsive shelf showing the first 4 instances',
      'Each card: clickable area (block emblem + name + loader/last played) + separate right sliders button to edit',
    ],
    propsAndState: ['Props: instances, selectedId, onSelectInstance, onCreateInstance, onBrowseInstances, onConfigureInstance'],
    exportsList: ['QuickSwitch'],
    replicationTip: 'Displays first 4 instances in a responsive CSS grid (.instance-shelf).',
  },
  {
    id: 'popular-modpacks',
    label: 'PopularModpacks.tsx',
    path: 'src/Launcher/MainContent/Home/PopularModpacks/PopularModpacks.tsx',
    folder: 'src/Launcher/MainContent/Home/PopularModpacks/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Live Modrinth trending modpacks spotlight feed on Home with loader tags and download counters.',
    whereSeen: 'Bottom-left column of the Home page.',
    previewKind: 'popular-modpacks',
    previewCaption: '4-Row Trending Modpacks Feed',
    uiParts: [
      'Section header: icon + "Popular modpacks" + "Modrinth catalog" + "Browse all >"',
      '4 stacked horizontal pack buttons (or 4 skeleton rows while loading / Retry state if offline)',
      'Each row: PackImage thumbnail, bold title + 1-line description + author/loaders, download counter, chevron',
      'Clicking any row opens PackDetails.tsx modal for that modpack',
    ],
    propsAndState: [
      'Props: active, onOpenPack(selection), onBrowseAll()',
      'Local state: packs (top 4 from Modrinth sorted by downloads), failed, attempt',
    ],
    exportsList: ['PopularModpacks'],
    replicationTip: 'Fetches top packs via services/modrinth.ts using AbortController when Home is active.',
  },
  {
    id: 'noticeboard',
    label: 'Noticeboard.tsx',
    path: 'src/Launcher/MainContent/Home/Noticeboard/Noticeboard.tsx',
    folder: 'src/Launcher/MainContent/Home/Noticeboard/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Filterable editorial news and launcher guide feed with read-tracking state.',
    whereSeen: 'Bottom-right column of the Home page.',
    previewKind: 'noticeboard',
    previewCaption: 'Newsroom & Release Notes Card',
    uiParts: [
      'Header: newspaper icon + "Noticeboard" + conditional "Mark read" button when unread items exist',
      'Filter strip: "All updates", "Minecraft", "Launcher", "Guides"',
      'Featured photo banner card (pale-garden.jpg + dark fade + title + "Read release notes >")',
      'Stacked secondary update rows opening ArticleDialog modal on click',
    ],
    propsAndState: [
      'Props: readUpdates[], onMarkArticleRead(id), onMarkAllRead(), onNavigate(page)',
      'Local state: newsFilter, activeArticle (NewsArticle | null)',
    ],
    exportsList: ['Noticeboard'],
    replicationTip: 'Reads static newsUpdates from data/instances.ts and opens ArticleDialog on click.',
  },
  {
    id: 'article-dialog',
    label: 'ArticleDialog.tsx',
    path: 'src/Launcher/MainContent/Home/Noticeboard/ArticleDialog.tsx',
    folder: 'src/Launcher/MainContent/Home/Noticeboard/',
    level: 3,
    category: 'views',
    kind: 'modal',
    summary: 'Reader modal for news updates and guides with deep-link action into Settings or Instances.',
    whereSeen: 'Centered modal overlay · Opens when clicking any featured banner or news item in Noticeboard.',
    previewKind: 'article-dialog',
    previewCaption: 'News Article Reader Modal',
    uiParts: [
      'Modal title bar: article headline + [X]',
      'Gold category label + date metadata line',
      'Multi-paragraph readable article body',
      'Full-width gold primary CTA ("Official Minecraft release notes", "Open memory settings", or "Manage instances")',
    ],
    propsAndState: ['Props: article (NewsArticle), onClose(), onNavigate(page) · Stateless'],
    exportsList: ['ArticleDialog'],
    replicationTip: 'Renders article paragraphs inside Shared/Modal.tsx.',
  },

  // L3 — Instances View
  {
    id: 'instances-view',
    label: 'Instances.tsx',
    path: 'src/Launcher/MainContent/Instances/Instances.tsx',
    folder: 'src/Launcher/MainContent/Instances/',
    level: 3,
    category: 'views',
    kind: 'view',
    summary: 'Full instance library with search, group/loader/sort filters, and persistent grid/list view toggle.',
    whereSeen: 'Full workspace view opened by clicking "Instances" in the sidebar or "Manage instances" in the dock.',
    previewKind: 'instances-page',
    previewCaption: 'Library Controls + Grid/Table Switcher',
    uiParts: [
      'Top filter bar: search box + Group dropdown + Loader dropdown + Sort dropdown',
      'Heading row: "Instances" + "N of M" status + "Clear filters" + Grid|List toggle + "+ New instance"',
      'Renders either <InstanceGrid /> cards or a structured table of <InstanceRow /> items (plus empty state)',
    ],
    propsAndState: [
      'Props: instances, selectedId, globalMemory, libraryView + CRUD callbacks',
      'Local state: search, libraryGroup, libraryLoader, librarySort',
    ],
    exportsList: ['Instances'],
    replicationTip: 'Filters instances locally and renders either InstanceGrid or InstanceRow table.',
  },
  {
    id: 'instance-grid',
    label: 'InstanceGrid.tsx',
    path: 'src/Launcher/MainContent/Instances/InstanceGrid.tsx',
    folder: 'src/Launcher/MainContent/Instances/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Card grid representation of instances with banner artwork, hover play/edit actions, and mod counts.',
    whereSeen: 'Inside the Instances page whenever the Grid view toggle is active.',
    previewKind: 'instance-grid',
    previewCaption: 'Artwork Card Grid',
    uiParts: [
      'Responsive multi-column card grid (.library-grid)',
      'Each card: biome banner image + scrim + overlapping block emblem',
      'Body: instance title, loader · version · mod count, last played & "Selected" / RAM footer',
      'Quick action icon bar: Play, Edit, Duplicate, Delete',
    ],
    propsAndState: ['Props: instances, selectedId, globalMemory, canDelete, onSelect, onLaunch, onEdit, onDuplicate, onDelete'],
    exportsList: ['InstanceGrid'],
    replicationTip: 'Uses InstanceArtwork and InstanceEmblem inside .library-grid.',
  },
  {
    id: 'instance-row',
    label: 'InstanceRow.tsx',
    path: 'src/Launcher/MainContent/Instances/InstanceRow.tsx',
    folder: 'src/Launcher/MainContent/Instances/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Compact table row view of an instance with inline Play, Edit, Duplicate, and guarded Delete confirmation.',
    whereSeen: 'Inside the Instances page whenever the List view toggle is active.',
    previewKind: 'instance-row',
    previewCaption: 'Library Table Row',
    uiParts: [
      'Left identity button: emblem box + instance name + loader · version · mods · last played',
      'Middle columns: Group name + Memory allocation (with green "Selected" label if active)',
      'Right action buttons: green "Play", "Edit", copy icon, and trash icon (flips to "Confirm" for 3.5s on first click)',
    ],
    propsAndState: [
      'Props: item, current, memory, canDelete, select, play, edit, duplicate, remove',
      'Local state: confirmDelete (auto-resets after 3.5 seconds)',
    ],
    exportsList: ['InstanceRow'],
    replicationTip: 'Includes 2-step delete confirmation state inside the row to prevent accidental deletion.',
  },

  // L3 — Modpacks & PackDetails
  {
    id: 'modpacks-view',
    label: 'Modpacks.tsx',
    path: 'src/Launcher/MainContent/Modpacks/Modpacks.tsx',
    folder: 'src/Launcher/MainContent/Modpacks/',
    level: 3,
    category: 'views',
    kind: 'view',
    summary: 'Source switcher between live Modrinth catalog and CurseForge catalog (checking server API key status).',
    whereSeen: 'Opened by clicking "Modpacks" in the sidebar (stays mounted in background so search state is preserved).',
    previewKind: 'modpacks-page',
    previewCaption: 'Source Switcher + Catalog Body',
    uiParts: [
      '2-tab source header: "Modrinth .mrpack (Live/Unavailable)" vs "CurseForge .zip (Checking/Live/Catalog)"',
      'Renders either <ModrinthCatalog /> or <CurseForgeCatalog /> below the source tabs',
    ],
    propsAndState: [
      'Props: active, onOpenPack(selection)',
      'Local state: source ("modrinth" | "curseforge"), modrinthError, cfStatus, cfRetry',
    ],
    exportsList: ['Modpacks'],
    replicationTip: 'Keeps selected source tab and checks /api/curseforge/status on mount.',
  },
  {
    id: 'modrinth-catalog',
    label: 'ModrinthCatalog.tsx',
    path: 'src/Launcher/MainContent/Modpacks/ModrinthCatalog.tsx',
    folder: 'src/Launcher/MainContent/Modpacks/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Searchable, paginated Modrinth modpack browser with version, loader, category, and sort filters.',
    whereSeen: 'Inside the Modpacks page when the Modrinth tab is selected.',
    previewKind: 'catalog-browser',
    previewCaption: 'Searchable Modpack Card Grid',
    uiParts: [
      'Search input (debounced 280ms) + 4 filter selects (Game version, Mod loader, Category, Sort by)',
      'Results header with total pack count & "Clear filters" button',
      'Grid of clickable modpack cards (PackImage icon, title, author, 2-line description, loader tags, download count)',
      'Bottom pagination bar ("1-12 of N" + Previous / Next buttons)',
    ],
    propsAndState: [
      'Props: active, onOpenPack, onErrorChange',
      'Local state: filters (PackFilters), versions[], results, loading, error, retry',
    ],
    exportsList: ['ModrinthCatalog'],
    replicationTip: 'Calls services/modrinth.ts directly (CORS-friendly public API) and passes selection to PackDetails.',
  },
  {
    id: 'curseforge-catalog',
    label: 'CurseForgeCatalog.tsx',
    path: 'src/Launcher/MainContent/Modpacks/CurseForgeCatalog.tsx',
    folder: 'src/Launcher/MainContent/Modpacks/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Searchable CurseForge modpack browser backed by server.ts proxy routes and graceful missing-key state.',
    whereSeen: 'Inside the Modpacks page when the CurseForge tab is selected.',
    previewKind: 'catalog-browser',
    previewCaption: 'Proxy-Backed CurseForge Catalog',
    uiParts: [
      'Identical search + 4-filter control bar (Game version, Mod loader, Category, Sort by)',
      'Card grid with CurseForge logos, summary, loaders, and download counts (plus skeleton & offline fallback with "Open CurseForge")',
      'Clicking any card opens PackDetails -> CurseForgePackDetails',
    ],
    propsAndState: [
      'Props: active, retryToken, onRetry, onReady, onOpenPack',
      'Local state: filters (CurseForgeFilters), versions[], categories[], results, loading, error',
    ],
    exportsList: ['CurseForgeCatalog'],
    replicationTip: 'Calls services/curseforge.ts -> /api/curseforge/* proxy routes in server.ts.',
  },
  {
    id: 'pack-details',
    label: 'PackDetails.tsx',
    path: 'src/Launcher/MainContent/PackDetails/PackDetails.tsx',
    folder: 'src/Launcher/MainContent/PackDetails/',
    level: 3,
    category: 'views',
    kind: 'modal',
    summary: 'Modal dialog container shown when you inspect a modpack, routing to either ModrinthPackDetails or CurseForgePackDetails.',
    whereSeen: 'Centered modal overlay · Opens whenever you click any modpack card on Home → Popular modpacks or in Modpacks.',
    previewKind: 'pack-details-modal',
    previewCaption: 'Centered Modpack Details Modal',
    uiParts: [
      'Dimmed full-screen modal frame (<Modal title={packTitle} close={onClose}>) with title + [X] close button',
      'Top identity block: square PackImage icon + source label (Modrinth/CurseForge) + author & download count',
      'Full modpack description paragraph',
      '"Choose a release" box: <select> version picker + loader/MC version tags + archive file size',
      'Action bar: green "Add as instance" button + "Download .mrpack/.zip" + external link',
    ],
    propsAndState: [
      'Props: selection (ModpackSelection), onClose(), onDownloaded(pack, file), onCreateInstance(payload)',
      'Stateless modal router switching on selection.source ("modrinth" vs "curseforge")',
    ],
    exportsList: ['PackDetails'],
    replicationTip: 'Wrap ModrinthPackDetails and CurseForgePackDetails inside Shared/Modal.tsx based on selection.source.',
  },
  {
    id: 'modrinth-details',
    label: 'ModrinthPackDetails.tsx',
    path: 'src/Launcher/MainContent/PackDetails/ModrinthPackDetails.tsx',
    folder: 'src/Launcher/MainContent/PackDetails/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Body inside PackDetails modal for Modrinth packs: fetches release versions, downloads .mrpack, or creates an instance.',
    whereSeen: 'Inside the PackDetails centered modal whenever the clicked modpack came from Modrinth.',
    previewKind: 'pack-details-modal',
    previewCaption: 'Modrinth Release Picker & Actions',
    uiParts: [
      'Pack icon + green "Modrinth" label + "by <author> · <N> downloads" + description',
      '"Choose a release" panel: <select> dropdown of filtered versions + loader/MC version tags + MB size',
      'Buttons: green "Add as instance", "Download .mrpack" (fetches blob directly), "View on Modrinth" link',
      'Inline green download confirmation or amber retryable error message',
    ],
    propsAndState: [
      'Props: pack (Modpack), filters, onDownloaded(), onCreateInstance()',
      'Local state: releases[], chosen release ID, busy, sent filename, versionError, downloadError',
    ],
    exportsList: ['ModrinthPackDetails'],
    replicationTip: 'Calls packReleases() and triggers either downloadBlob() or onCreateInstance().',
  },
  {
    id: 'curseforge-details',
    label: 'CurseForgePackDetails.tsx',
    path: 'src/Launcher/MainContent/PackDetails/CurseForgePackDetails.tsx',
    folder: 'src/Launcher/MainContent/PackDetails/',
    level: 3,
    category: 'views',
    kind: 'component',
    summary: 'Body inside PackDetails modal for CurseForge packs: fetches pack files via server proxy and streams .zip downloads.',
    whereSeen: 'Inside the PackDetails centered modal whenever the clicked modpack came from CurseForge.',
    previewKind: 'pack-details-modal',
    previewCaption: 'CurseForge Release Picker & Actions',
    uiParts: [
      'Pack logo + warm "CurseForge" label + "by <author> · <N> downloads" + summary',
      '"Choose a release" panel: <select> of Release/Beta/Alpha files + game versions + file size',
      'Buttons: green "Add as instance", "Download .zip" (streams from /api/curseforge/.../download), "View on CurseForge"',
    ],
    propsAndState: [
      'Props: pack (CurseForgePack), filters, onDownloaded(), onCreateInstance()',
      'Local state: files[], chosen file ID, busy, sent filename, versionError, downloadError',
    ],
    exportsList: ['CurseForgePackDetails'],
    replicationTip: 'Streams downloads through /api/curseforge/mods/:modId/files/:fileId/download.',
  },

  // L3 — Activity & Settings
  {
    id: 'activity-view',
    label: 'Activity.tsx',
    path: 'src/Launcher/MainContent/Activity/Activity.tsx',
    folder: 'src/Launcher/MainContent/Activity/',
    level: 3,
    category: 'views',
    kind: 'view',
    summary: 'Chronological activity feed recording launches, edits, duplications, downloads, and deletions.',
    whereSeen: 'Opened from "Activity" in the sidebar · Shows up to 50 recent session events.',
    previewKind: 'activity-page',
    previewCaption: 'Chronological Event Log List',
    uiParts: [
      'Header: "Recent activity" + tabular event count + "Clear history" button',
      'List of event rows: icon badge, bold instance/pack name, action detail line, right-aligned timestamp',
      'Empty state: clock icon + "No activity yet" + "Go to Home" & "Browse modpacks" buttons',
    ],
    propsAndState: ['Props: logs (ActivityLog[]), onClearHistory, onGoHome, onBrowseModpacks · Stateless'],
    exportsList: ['Activity'],
    replicationTip: 'Renders empty-state shortcuts to Home/Modpacks when logs array is empty.',
  },
  {
    id: 'settings-view',
    label: 'Settings.tsx',
    path: 'src/Launcher/MainContent/Settings/Settings.tsx',
    folder: 'src/Launcher/MainContent/Settings/',
    level: 3,
    category: 'views',
    kind: 'view',
    summary: 'Category-tabbed global preferences view including MemoryDial, pre-launch toggle, Diagnostics export, and reset.',
    whereSeen: 'Opened from "Settings" in the sidebar.',
    previewKind: 'settings-page',
    previewCaption: '2-Column Preferences Screen',
    uiParts: [
      'Left vertical category rail: General, Java & memory, Display, Diagnostics, Accounts',
      'Right settings stack rendered dynamically from settingGroups in data/preferences.ts',
      'Special panels: <MemoryDial /> on Java & memory, Pre-launch <Toggle /> on General, Steve profile card on Accounts, Export JSON / guarded Reset on Diagnostics',
    ],
    propsAndState: [
      'Props: preferences, update(), memory, setMemory(), checks, setChecks(), account(), exportConfig(), reset()',
      'Local state: tab (active category), confirmReset (2-step confirmation)',
    ],
    exportsList: ['Settings'],
    replicationTip: 'Drives UI from settingGroups in data/preferences.ts rather than hardcoding every form field.',
  },

  // L3 — Instance Editor Tabs
  {
    id: 'editor-general',
    label: 'GeneralTab.tsx',
    path: 'src/Launcher/InstanceEditor/GeneralTab.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 3,
    category: 'editor',
    kind: 'component',
    summary: 'Edits instance name, group, emblem icon, backdrop artwork gallery picker, tags, and notes.',
    whereSeen: 'First tab ("General") inside the InstanceEditor modal.',
    previewKind: 'editor-general-tab',
    previewCaption: 'General Tab (Name, Icons & Backdrops)',
    uiParts: [
      '2-column text inputs: Instance name (validated for uniqueness) + Group',
      '4x2 "Instance icon" picker grid (8 pixel block emblems with checkmark)',
      '3/4-column "Stage backdrop" grid showing 11 biome photo thumbnails + "Match icon" reset link',
      'Tags input + multi-line Notes textarea',
    ],
    propsAndState: ['Props: draft, duplicateName, onChange(Partial<Instance>) · Controlled by InstanceEditor'],
    exportsList: ['GeneralTab'],
    replicationTip: 'Uses backdropGallery from data/backdrops.ts and instanceIcons from Shared/InstanceEmblem.tsx.',
  },
  {
    id: 'editor-version',
    label: 'GameVersionTab.tsx',
    path: 'src/Launcher/InstanceEditor/GameVersionTab.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 3,
    category: 'editor',
    kind: 'component',
    summary: 'Configures Minecraft version, mod loader (Vanilla/Fabric/Forge/NeoForge), and optional loader override.',
    whereSeen: '"Game version" tab inside the InstanceEditor modal.',
    previewKind: 'editor-version-tab',
    previewCaption: 'Loader Cards & Version Grid',
    uiParts: [
      '2x2 Mod loader cards: Vanilla, Fabric, Forge, NeoForge (with block emblems & descriptions)',
      'Version search box + "Older releases" checkbox (reveals 1.16.5, 1.12.2, 1.8.9)',
      '3-column clickable Minecraft version grid + optional "Loader version override" input',
      'Compatibility / world-backup warning banners when switching versions',
    ],
    propsAndState: [
      'Props: draft, initialVersion?, incompatible, onChange()',
      'Local state: versionQuery, showOld',
    ],
    exportsList: ['GameVersionTab'],
    replicationTip: 'Updates draft version and loader fields cleanly.',
  },
  {
    id: 'editor-java',
    label: 'JavaMemoryTab.tsx',
    path: 'src/Launcher/InstanceEditor/JavaMemoryTab.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 3,
    category: 'editor',
    kind: 'component',
    summary: 'Per-instance Java executable path, JVM arguments, and optional MemoryDial RAM override.',
    whereSeen: '"Java & memory" tab inside the InstanceEditor modal.',
    previewKind: 'editor-java-tab',
    previewCaption: 'RAM Override & JVM Settings Tab',
    uiParts: [
      'Memory card: "Override instance memory" Toggle + <MemoryDial /> (when enabled) + Minimum memory (-Xms) MiB input',
      'Java runtime card: Preferred Java version <select> (Auto/8/17/21) + custom executable path input',
      '"Verify Java compatibility" Toggle + Additional JVM arguments textarea',
    ],
    propsAndState: ['Props: draft, globalMemory, minimumMiB, maximumMiB, onChange(), onAdvancedChange()'],
    exportsList: ['JavaMemoryTab'],
    replicationTip: 'Reuses Shared/MemoryDial.tsx and Shared/Toggle.tsx.',
  },
  {
    id: 'editor-content',
    label: 'ContentInventoryTab.tsx',
    path: 'src/Launcher/InstanceEditor/ContentInventoryTab.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 3,
    category: 'editor',
    kind: 'component',
    summary: 'Manages mods, resource packs, shaders, and worlds with enable/disable toggles and file upload dropzone.',
    whereSeen: '"Mods & packs" and "Worlds & files" tabs inside InstanceEditor (also opened directly by "Mods" / "Worlds" buttons on ActiveStage & LaunchDock).',
    previewKind: 'editor-content-tab',
    previewCaption: 'Mods / Worlds File Inventory Tab',
    uiParts: [
      'Sub-category tabs (Mods, Resource packs, Shaders) with item counts (hidden in Worlds mode)',
      'Search input + scrollable file table showing filename, byte size, Enabled/Disabled toggle, and Remove [X]',
      'Dashed file picker accepting .jar/.zip files + Worlds backup toggle & retention count',
    ],
    propsAndState: [
      'Props: instance, worlds (boolean), onChange(), onAdvancedChange()',
      'Local state: category, query, message',
    ],
    exportsList: ['ContentInventoryTab'],
    replicationTip: 'Reads contentCategories from data/instances.ts.',
  },
  {
    id: 'editor-extra',
    label: 'ExtraSettingsTabs.tsx',
    path: 'src/Launcher/InstanceEditor/ExtraSettingsTabs.tsx',
    folder: 'src/Launcher/InstanceEditor/',
    level: 3,
    category: 'editor',
    kind: 'component',
    summary: 'Groups LaunchTab, ConsoleLogsTab, ImportExportTab, and AdvancedTab in one module.',
    whereSeen: 'Powers the bottom 4 tabs of InstanceEditor: Launch, Console & logs, Advanced, and Import / export.',
    previewKind: 'editor-extra-tab',
    previewCaption: '4 Remaining InstanceEditor Tabs',
    uiParts: [
      'LaunchTab: window resolution select, fullscreen mode, quick-join server IP, extra game args',
      'ConsoleLogsTab: show-console rule, max log lines, timestamp/auto-close toggles, log preview box',
      'AdvancedTab: working directory, wrapper, pre-launch, and post-exit command inputs + Clear button',
      'ImportExportTab: copy existing instance select, .json file importer, and Export JSON button',
    ],
    propsAndState: ['Controlled tab forms receiving draft, instances, and callbacks from InstanceEditor'],
    exportsList: ['LaunchTab', 'ConsoleLogsTab', 'ImportExportTab', 'AdvancedTab'],
    replicationTip: 'Handles resolution, fullscreen, auto-backup, and JSON import/export per instance.',
  },

  // L4 — Shared UI Primitives
  {
    id: 'shared-icon',
    label: 'Icon.tsx',
    path: 'src/Launcher/Shared/Icon.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Central SVG stroke icon registry (30+ launcher icons) plus IconLabel helper.',
    whereSeen: 'Used inside almost every button, nav row, modal close button, and input field across the app.',
    previewKind: 'shared-visual-atom',
    previewCaption: 'Inline SVG Stroke Icon Set',
    uiParts: [
      'Maps IconName keys ("play", "box", "sliders", "layers", "search", "trash", etc.) to crisp 24x24 Lucide-style paths',
      'IconLabel combines an <Icon /> beside a text span with consistent gap & alignment',
    ],
    propsAndState: ['Icon props: name (IconName), className · Zero state'],
    exportsList: ['Icon', 'IconLabel', 'IconName'],
    replicationTip: 'Single inline SVG path dictionary; avoids inconsistent icon sizing across components.',
  },
  {
    id: 'shared-emblem',
    label: 'InstanceEmblem.tsx',
    path: 'src/Launcher/Shared/InstanceEmblem.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Isometric Minecraft block & item SVG emblems (Overworld, Workbench, Diamond, Amethyst, Redstone, Ender, Pickaxe, Elixir).',
    whereSeen: 'Rendered beside every instance in Sidebar, LaunchDock, ActiveStage, QuickSwitch, Instances, and InstanceEditor.',
    previewKind: 'shared-visual-atom',
    previewCaption: '8 Isometric Block & Gear Emblems',
    uiParts: [
      '8 hand-crafted multi-path SVG icons: grass, craft, diamond, stone, redstone, ender, pickaxe, potion',
      'Exports instanceIcons metadata array used by GeneralTab icon picker',
    ],
    propsAndState: ['Props: kind (defaults to "grass"), className · Zero state'],
    exportsList: ['InstanceEmblem', 'instanceIcons'],
    replicationTip: 'Maps instance.kind string to themed pixel SVG icons.',
  },
  {
    id: 'shared-artwork',
    label: 'InstanceArtwork.tsx',
    path: 'src/Launcher/Shared/InstanceArtwork.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Renders instance biome backdrop photography with automatic CSS gradient fallback if an image fails to load.',
    whereSeen: 'Background layer of the ActiveStage hero banner on Home and the top banner of every InstanceGrid card.',
    previewKind: 'shared-visual-atom',
    previewCaption: 'Resilient Backdrop Photo + Fallback',
    uiParts: [
      'Resolves biome image & fallback gradient via resolveInstanceBackdrop(kind, backdrop)',
      'Renders <img> with referrerPolicy="no-referrer", falling back cleanly to a Tailwind gradient <div> on error',
    ],
    propsAndState: [
      'Props: kind, backdrop?, className',
      'Local state: failed (resets whenever resolved art.src changes)',
    ],
    exportsList: ['InstanceArtwork'],
    replicationTip: 'Resolves backdrop URL via data/backdrops.ts.',
  },
  {
    id: 'shared-pack-image',
    label: 'PackImage.tsx',
    path: 'src/Launcher/Shared/PackImage.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Resilient modpack thumbnail component validating allowed CDN hosts and falling back to a box icon on errors.',
    whereSeen: 'Square pack icon inside PopularModpacks, ModrinthCatalog, CurseForgeCatalog, and PackDetails modal.',
    previewKind: 'shared-visual-atom',
    previewCaption: 'Allow-Listed Modpack Thumbnail',
    uiParts: [
      'Checks HTTPS URL against allowedHosts (cdn.modrinth.com or forgecdn.net)',
      'Displays lazy-loaded <img> or falls back to <Icon name="box" /> if missing or broken',
    ],
    propsAndState: ['Props: url, allowedHosts[], className, iconClassName · Local state: failed'],
    exportsList: ['PackImage'],
    replicationTip: 'Tracks image load error state locally and falls back to Icon("box").',
  },
  {
    id: 'shared-memory-dial',
    label: 'MemoryDial.tsx',
    path: 'src/Launcher/Shared/MemoryDial.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Hardware-styled RAM allocation slider (512-16,384 MiB in 256 MiB ticks) paired with an exact numeric MiB input.',
    whereSeen: 'Inside Settings → Java & memory and InstanceEditor → Java & memory (when instance override is on).',
    previewKind: 'shared-memory-dial',
    previewCaption: 'Tick-Mark Slider + Exact MiB Input',
    uiParts: [
      'Left range track: 33 vertical tick marks + gold progress fill + ribbed gold draggable thumb',
      'Scale ticks underneath: 512 — 8,192 — 16,384 MiB',
      'Right numeric box: exact MiB number input + "MiB" suffix + computed GB readout below',
    ],
    propsAndState: [
      'Props: value (in MiB), change(mib), id',
      'Local state: typed string synced on blur & valid integer input',
    ],
    exportsList: ['MemoryDial'],
    replicationTip: 'Accepts value in MiB and formats display via utils/format.ts.',
  },
  {
    id: 'shared-modal',
    label: 'Modal.tsx',
    path: 'src/Launcher/Shared/Modal.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Accessible centered dialog overlay handling Escape key, backdrop click, Tab focus trapping, and focus restoration.',
    whereSeen: 'Provides the dialog frame for InstanceEditor, LaunchDialog, AccountDialog, PackDetails, and ArticleDialog.',
    previewKind: 'shared-modal',
    previewCaption: 'Reusable Accessible Dialog Shell',
    uiParts: [
      'Fixed z-50 dark blurred backdrop (bg-black/75 backdrop-blur-md)',
      'Dialog container (max-w-md default, or max-w-4xl when wide=true) with #1a1714 title bar + [X]',
      'Scrollable body slot (children) + optional sticky bottom footer bar',
    ],
    propsAndState: [
      'Props: title, children, close(), wide?, footer?',
      'Uses focus-trap keydown listener & saves/restores previous document.activeElement',
    ],
    exportsList: ['Modal'],
    replicationTip: 'Shared by InstanceEditor, LaunchDialog, AccountDialog, PackDetails, and ArticleDialog.',
  },
  {
    id: 'shared-toggle',
    label: 'Toggle.tsx',
    path: 'src/Launcher/Shared/Toggle.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Accessible boolean switch button (role="switch", aria-checked) with smooth green/charcoal pill track.',
    whereSeen: 'Used throughout Settings and InstanceEditor (Pre-launch checks, Override memory, Backups, Console options).',
    previewKind: 'shared-toggle',
    previewCaption: 'Accessible Pill Switch',
    uiParts: [
      '40x40px touch target wrapping a 36x20px rounded switch track',
      'OFF state: dark inset track with muted knob left; ON state: sage green track with dark knob translated right',
    ],
    propsAndState: ['Props: label, value (boolean), change(boolean), id? · Controlled'],
    exportsList: ['Toggle'],
    replicationTip: 'Controlled boolean switch used across Settings and InstanceEditor tabs.',
  },
  {
    id: 'shared-toast',
    label: 'ToastNotification.tsx',
    path: 'src/Launcher/Shared/ToastNotification.tsx',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'component',
    summary: 'Ephemeral bottom-right toast banner rendered by Launcher.tsx for 4.5s whenever an action confirms.',
    whereSeen: 'Floats near the bottom-right corner above LaunchDock after saving, duplicating, deleting, or exporting.',
    previewKind: 'shared-toast',
    previewCaption: 'Floating Confirmation Banner',
    uiParts: [
      'Returns null when message is empty',
      'Renders <div role="status" className="flint-toast"> with green check icon + confirmation text',
    ],
    propsAndState: ['Props: message (string) · Auto-cleared after 4.5s by Launcher.tsx'],
    exportsList: ['ToastNotification'],
    replicationTip: 'Positioned fixed above LaunchDock via .flint-toast.',
  },
  {
    id: 'shared-styles',
    label: 'styles.ts',
    path: 'src/Launcher/Shared/styles.ts',
    folder: 'src/Launcher/Shared/',
    level: 4,
    category: 'shared',
    kind: 'util',
    summary: 'Shared Tailwind utility class strings (buttonClass, fieldClass, settingsCardClass) for consistent inputs and cards.',
    whereSeen: 'Imported across Modal, Settings, and all InstanceEditor tabs to keep inputs & cards uniform.',
    previewKind: 'data-contract',
    previewCaption: 'Shared Tailwind Class Constants',
    uiParts: [
      'buttonClass: shared min-h-9 rounded-md padding & focus-visible gold ring',
      'fieldClass: dark inset input/select styling with 40px height & gold focus ring',
      'settingsCardClass: panel border & padding used on every Settings & Java tab card',
    ],
    propsAndState: ['Pure exported string constants — no UI or state'],
    exportsList: ['buttonClass', 'fieldClass', 'settingsCardClass'],
    replicationTip: 'Centralizes repeated Tailwind form/card class combinations.',
  },

  // L4 — Data, Services, Types, Utils, Assets
  {
    id: 'data-instances',
    label: 'instances.ts',
    path: 'src/data/instances.ts',
    folder: 'src/data/',
    level: 4,
    category: 'shared',
    kind: 'data',
    summary: 'Seed data: launcherPages nav items, contentCategories, defaultInstances, and newsUpdates articles.',
    whereSeen: 'Non-UI data module · Seeds Sidebar nav, initial Instance list, ContentInventoryTab categories, and Noticeboard articles.',
    previewKind: 'data-contract',
    previewCaption: 'Seed Data & Navigation Registry',
    uiParts: [
      'launcherPages: Play (Home), Instances, Modpacks, Activity, Settings',
      'contentCategories: mod (.jar), resourcepack (.zip), shader (.zip), world (.zip)',
      'defaultInstances: starter Vanilla, Fabric, Forge, NeoForge instances',
      'newsUpdates: editorial Pale Garden release notes & launcher guides',
    ],
    propsAndState: ['Static read-only TypeScript arrays imported on startup'],
    exportsList: ['launcherPages', 'contentCategories', 'defaultInstances', 'newsUpdates'],
    replicationTip: 'Edit this file to customize default instances, sidebar pages, or newsroom entries.',
  },
  {
    id: 'data-preferences',
    label: 'preferences.ts',
    path: 'src/data/preferences.ts',
    folder: 'src/data/',
    level: 4,
    category: 'shared',
    kind: 'data',
    summary: 'Schema-driven settings definitions (preferenceDefaults, settingsIcons, settingGroups) driving Settings.tsx.',
    whereSeen: 'Non-UI schema · Read by Launcher.tsx for defaults and by Settings.tsx to generate preference controls.',
    previewKind: 'data-contract',
    previewCaption: 'Schema-Driven Settings Registry',
    uiParts: [
      'preferenceDefaults: startPage, closeOnLaunch, resolution, reducedMotion, etc.',
      'settingGroups: General, Java & memory, Display, Diagnostics group titles & SettingControl definitions',
      'Each control specifies key, label, help text, and whether to render Toggle, <select>, or <input>',
    ],
    propsAndState: ['Declarative dictionary — adding an entry here automatically renders it in Settings.tsx'],
    exportsList: ['preferenceDefaults', 'settingsIcons', 'settingGroups'],
    replicationTip: 'Adding a new setting group or control here automatically renders it in Settings.',
  },
  {
    id: 'data-backdrops',
    label: 'backdrops.ts',
    path: 'src/data/backdrops.ts',
    folder: 'src/data/',
    level: 4,
    category: 'shared',
    kind: 'data',
    summary: 'Catalog of 11 Minecraft biome backdrop images and helper resolvers mapping instance kinds to art.',
    whereSeen: 'Non-UI data & resolvers · Used by InstanceArtwork (cards/hero) and GeneralTab (backdrop picker).',
    previewKind: 'data-contract',
    previewCaption: '11 Biome Backdrops & Resolvers',
    uiParts: [
      'backdropGallery: 11 biome entries pointing to /images/backgrounds/*.jpg with fallback gradients',
      'defaultBackdropForKind(): maps grass/diamond/craft/stone/ender etc. to a thematic biome',
      'resolveInstanceBackdrop(): validates custom backdrop ID or falls back safely',
    ],
    propsAndState: ['Tested by src/data/backdrops.test.ts to guarantee every image exists in public/'],
    exportsList: ['backdropGallery', 'isValidBackdropId', 'defaultBackdropForKind', 'resolveInstanceBackdrop'],
    replicationTip: 'Tested by src/data/backdrops.test.ts to guarantee every backdrop file exists in public/images/backgrounds/.',
  },
  {
    id: 'service-modrinth',
    label: 'modrinth.ts',
    path: 'src/services/modrinth.ts',
    folder: 'src/services/',
    level: 4,
    category: 'shared',
    kind: 'service',
    summary: 'Client API client for Modrinth v2 search, game versions, and pack release downloads.',
    whereSeen: 'Non-UI network client · Called directly by PopularModpacks, ModrinthCatalog, and ModrinthPackDetails.',
    previewKind: 'api-proxy',
    previewCaption: 'Modrinth v2 Public API Client',
    uiParts: [
      'searchPacks(filters, signal) -> GET https://api.modrinth.com/v2/search with facets JSON',
      'packGameVersions(signal) -> GET /tag/game_version',
      'packReleases(pack, filters, signal) -> GET /project/:id/version',
      'packFile() & packPage() helpers for .mrpack download URLs',
    ],
    propsAndState: ['Supports AbortSignal cancellation; zero API key needed (public CORS API)'],
    exportsList: ['searchPacks', 'packGameVersions', 'packReleases', 'packFile', 'packPage'],
    replicationTip: 'Talks directly to https://api.modrinth.com/v2 with AbortSignal cancellation.',
  },
  {
    id: 'service-curseforge',
    label: 'curseforge.ts',
    path: 'src/services/curseforge.ts',
    folder: 'src/services/',
    level: 4,
    category: 'shared',
    kind: 'service',
    summary: 'Client API wrapper calling local Express /api/curseforge/* proxy endpoints.',
    whereSeen: 'Non-UI network client · Called by Modpacks, CurseForgeCatalog, and CurseForgePackDetails.',
    previewKind: 'api-proxy',
    previewCaption: 'CurseForge Local Proxy Client',
    uiParts: [
      'curseForgeStatus() -> GET /api/curseforge/status',
      'curseForgeMeta() -> GET /api/curseforge/meta',
      'searchCurseForgePacks() -> GET /api/curseforge/search',
      'curseForgeFiles() & curseForgeDownloadPath() -> /api/curseforge/mods/:id/files',
    ],
    propsAndState: ['Communicates only with same-origin Express /api/curseforge/* so API secrets stay on server.ts'],
    exportsList: ['curseForgeStatus', 'curseForgeMeta', 'searchCurseForgePacks', 'curseForgeFiles', 'curseForgeDownloadPath'],
    replicationTip: 'Bridges CurseForgeCatalog / CurseForgePackDetails to server.ts without exposing API keys.',
  },
  {
    id: 'types-launcher',
    label: 'launcher.ts',
    path: 'src/types/launcher.ts',
    folder: 'src/types/',
    level: 4,
    category: 'shared',
    kind: 'types',
    summary: 'Core TypeScript interfaces & union types (LauncherPageId, Instance, ContentEntry, ActivityLog, ModpackSelection).',
    whereSeen: 'Non-UI type contracts · Imported at compile time by Launcher, views, modals, and data modules.',
    previewKind: 'data-contract',
    previewCaption: 'Shared TypeScript Contracts',
    uiParts: [
      'LauncherPageId: "Play" | "Instances" | "Modpacks" | "Activity" | "Settings" | "Visuals"',
      'Instance: id, name, version, loader, mods, kind, backdrop?, memory?, contents?, advanced?',
      'ModpackSelection: discriminated union of Modrinth pack vs CurseForge pack',
      'ActivityLog, NewsArticle, SettingGroup, CreateModpackInstancePayload',
    ],
    propsAndState: ['Compile-time TypeScript definitions only (stripped at build)'],
    exportsList: ['LauncherPageId', 'Instance', 'ActivityLog', 'NewsArticle', 'ModpackSelection', 'SettingGroup'],
    replicationTip: 'Write this types file early; nearly every component imports its contracts from here.',
  },
  {
    id: 'util-storage',
    label: 'storage.ts',
    path: 'src/utils/storage.ts',
    folder: 'src/utils/',
    level: 4,
    category: 'shared',
    kind: 'util',
    summary: 'Safe localStorage JSON read/write wrappers catching quota or private-mode exceptions.',
    whereSeen: 'Non-UI persistence helper · Used by Launcher.tsx to load and save all user data across reloads.',
    previewKind: 'data-contract',
    previewCaption: 'Safe Browser Persistence Wrapper',
    uiParts: [
      'readLocalStorage<T>(key, fallback): safely parses JSON and returns fallback on error/missing key',
      'writeLocalStorage(key, value): returns boolean false instead of throwing if storage is full/blocked',
      'Persists keys: flint-instances, flint-preferences, flint-memory, flint-checks, flint-activity, flint-library-view',
    ],
    propsAndState: ['Pure browser storage helpers — no React state'],
    exportsList: ['readLocalStorage', 'writeLocalStorage'],
    replicationTip: 'Prevents JSON.parse or storage permission errors from crashing Launcher initialization.',
  },
  {
    id: 'util-format',
    label: 'format.ts',
    path: 'src/utils/format.ts',
    folder: 'src/utils/',
    level: 4,
    category: 'shared',
    kind: 'util',
    summary: 'Formatting helpers for compact download numbers, memory GB/MiB labels, byte sizes, and JSON/Blob downloads.',
    whereSeen: 'Non-UI utility · Used across Modpack cards, LaunchDock, MemoryDial, ContentInventoryTab, and Export actions.',
    previewKind: 'data-contract',
    previewCaption: 'Formatting & File Download Utils',
    uiParts: [
      'compactNumber: Intl.NumberFormat compact formatter (e.g. 1.2M downloads)',
      'memoryLabel(gb): formats 4 -> "4 GB" or 0.5 -> "512 MiB"',
      'formatFileSize(bytes): B / KB / MB string',
      'downloadBlob() & downloadJsonFile(): creates temporary object URL and triggers browser download',
    ],
    propsAndState: ['Pure formatting & DOM download helpers'],
    exportsList: ['compactNumber', 'memoryLabel', 'formatFileSize', 'downloadBlob', 'downloadJsonFile'],
    replicationTip: 'Pure functions with zero side effects except browser file download triggers.',
  },
  {
    id: 'public-assets',
    label: 'public/ Assets',
    path: 'public/',
    folder: 'public/',
    level: 4,
    category: 'shared',
    kind: 'assets',
    summary: 'Static assets served at /: favicon.png, brand/flint*.svg logos, and 11 biome images in images/backgrounds/.',
    whereSeen: 'Served directly at root URLs (/favicon.png, /images/backgrounds/pale-garden.jpg, etc.).',
    previewKind: 'boot-config',
    previewCaption: 'Static Brand & Biome Artwork',
    uiParts: [
      'public/favicon.png + public/brand/flint*.svg logos',
      'public/images/backgrounds/*.jpg (11 Minecraft biome paintings: alpine-peaks, pale-garden, cherry-ridge, etc.)',
    ],
    propsAndState: ['Static files copied into dist/ on Vite build'],
    exportsList: ['favicon.png', 'brand/flint.svg', 'images/backgrounds/*.jpg'],
    replicationTip: 'Copy static images into public/images/backgrounds/ so /images/backgrounds/... URLs resolve directly.',
  },
];

export const ARCHITECTURE_GROUPS: VisualFolderGroup[] = [
  {
    id: 'grp-root-config',
    label: 'Root & Build Config',
    path: '/',
    level: 0,
    nodeIds: ['package-json', 'vite-config', 'tsconfig', 'server-ts', 'index-html'],
  },
  {
    id: 'grp-src-boot',
    label: 'src/ Entry',
    path: 'src/',
    level: 0,
    nodeIds: ['src-main', 'src-css'],
  },
  {
    id: 'grp-app-root',
    label: 'App Root & Visuals',
    path: 'src/Launcher/ & /',
    level: 1,
    nodeIds: ['launcher', 'visuals-root'],
  },
  {
    id: 'grp-shell-regions',
    label: 'Shell Regions',
    path: 'src/Launcher/',
    level: 2,
    nodeIds: ['sidebar', 'main-content', 'launch-dock'],
  },
  {
    id: 'grp-shell-modals',
    label: 'Root Modals',
    path: 'src/Launcher/*Dialog & Editor',
    level: 2,
    nodeIds: ['instance-editor', 'launch-dialog', 'account-dialog'],
  },
  {
    id: 'grp-sidebar-dock',
    label: 'Sidebar & Dock Parts',
    path: 'Sidebar/ & LaunchDock/',
    level: 3,
    nodeIds: ['sidebar-nav', 'quick-instance-list', 'instance-picker'],
  },
  {
    id: 'grp-home',
    label: 'MainContent/Home/',
    path: 'src/Launcher/MainContent/Home/',
    level: 3,
    nodeIds: ['home-view', 'active-stage', 'quick-switch', 'popular-modpacks', 'noticeboard', 'article-dialog'],
  },
  {
    id: 'grp-instances',
    label: 'MainContent/Instances/',
    path: 'src/Launcher/MainContent/Instances/',
    level: 3,
    nodeIds: ['instances-view', 'instance-grid', 'instance-row'],
  },
  {
    id: 'grp-modpacks',
    label: 'MainContent/Modpacks & PackDetails/',
    path: 'src/Launcher/MainContent/Modpacks/',
    level: 3,
    nodeIds: [
      'modpacks-view',
      'modrinth-catalog',
      'curseforge-catalog',
      'pack-details',
      'modrinth-details',
      'curseforge-details',
    ],
  },
  {
    id: 'grp-activity-settings',
    label: 'Activity/ & Settings/',
    path: 'src/Launcher/MainContent/',
    level: 3,
    nodeIds: ['activity-view', 'settings-view'],
  },
  {
    id: 'grp-editor-tabs',
    label: 'InstanceEditor/ Tabs',
    path: 'src/Launcher/InstanceEditor/',
    level: 3,
    nodeIds: ['editor-general', 'editor-version', 'editor-java', 'editor-content', 'editor-extra'],
  },
  {
    id: 'grp-shared-ui',
    label: 'Launcher/Shared/',
    path: 'src/Launcher/Shared/',
    level: 4,
    nodeIds: [
      'shared-icon',
      'shared-emblem',
      'shared-artwork',
      'shared-pack-image',
      'shared-memory-dial',
      'shared-modal',
      'shared-toggle',
      'shared-toast',
      'shared-styles',
    ],
  },
  {
    id: 'grp-data-services',
    label: 'data/, services/, types/, utils/',
    path: 'src/',
    level: 4,
    nodeIds: [
      'data-instances',
      'data-preferences',
      'data-backdrops',
      'service-modrinth',
      'service-curseforge',
      'types-launcher',
      'util-storage',
      'util-format',
      'public-assets',
    ],
  },
];

export const ARCHITECTURE_EDGES: VisualEdge[] = [
  // L0 Boot chain
  { id: 'e-pkg-vite', from: 'package-json', to: 'vite-config', kind: 'hierarchy', label: 'build tooling' },
  { id: 'e-pkg-ts', from: 'package-json', to: 'tsconfig', kind: 'hierarchy', label: 'typecheck' },
  { id: 'e-pkg-srv', from: 'package-json', to: 'server-ts', kind: 'hierarchy', label: 'dev/start' },
  { id: 'e-srv-html', from: 'server-ts', to: 'index-html', kind: 'hierarchy', label: 'serves SPA' },
  { id: 'e-html-main', from: 'index-html', to: 'src-main', kind: 'hierarchy', label: 'mounts #root' },
  { id: 'e-main-css', from: 'src-main', to: 'src-css', kind: 'import', label: 'global CSS' },
  { id: 'e-main-launcher', from: 'src-main', to: 'launcher', kind: 'hierarchy', label: 'renders' },

  // L1 -> L2 Shell & Overlays
  { id: 'e-launcher-sidebar', from: 'launcher', to: 'sidebar', kind: 'hierarchy', label: 'navigation' },
  { id: 'e-launcher-main', from: 'launcher', to: 'main-content', kind: 'hierarchy', label: 'active route' },
  { id: 'e-launcher-dock', from: 'launcher', to: 'launch-dock', kind: 'hierarchy', label: 'launch bar' },
  { id: 'e-launcher-editor', from: 'launcher', to: 'instance-editor', kind: 'hierarchy', label: 'create/edit modal' },
  { id: 'e-launcher-launch', from: 'launcher', to: 'launch-dialog', kind: 'hierarchy', label: 'launch modal' },
  { id: 'e-launcher-account', from: 'launcher', to: 'account-dialog', kind: 'hierarchy', label: 'profile modal' },
  { id: 'e-launcher-toast', from: 'launcher', to: 'shared-toast', kind: 'import', label: 'toast banner' },
  { id: 'e-launcher-storage', from: 'launcher', to: 'util-storage', kind: 'import', label: 'persist state' },
  { id: 'e-launcher-data-inst', from: 'launcher', to: 'data-instances', kind: 'import', label: 'seed data' },
  { id: 'e-launcher-data-pref', from: 'launcher', to: 'data-preferences', kind: 'import', label: 'defaults' },
  { id: 'e-launcher-types', from: 'launcher', to: 'types-launcher', kind: 'import', label: 'types' },

  // Sidebar & Visuals wiring
  { id: 'e-sidebar-nav', from: 'sidebar', to: 'sidebar-nav', kind: 'hierarchy', label: 'nav links' },
  { id: 'e-sidebar-quick', from: 'sidebar', to: 'quick-instance-list', kind: 'hierarchy', label: 'quick list' },
  { id: 'e-sidebar-visuals', from: 'sidebar', to: 'visuals-root', kind: 'hierarchy', label: 'Visuals section' },
  { id: 'e-sidebar-icon', from: 'sidebar', to: 'shared-icon', kind: 'import', label: 'chevron icon' },
  { id: 'e-main-visuals', from: 'main-content', to: 'visuals-root', kind: 'hierarchy', label: 'renders Visuals' },

  // LaunchDock children
  { id: 'e-dock-picker', from: 'launch-dock', to: 'instance-picker', kind: 'hierarchy', label: 'dropdown' },
  { id: 'e-dock-emblem', from: 'launch-dock', to: 'shared-emblem', kind: 'import', label: 'icon' },
  { id: 'e-dock-format', from: 'launch-dock', to: 'util-format', kind: 'import', label: 'memoryLabel' },

  // MainContent -> Views
  { id: 'e-main-home', from: 'main-content', to: 'home-view', kind: 'hierarchy', label: 'view: Play' },
  { id: 'e-main-instances', from: 'main-content', to: 'instances-view', kind: 'hierarchy', label: 'view: Instances' },
  { id: 'e-main-modpacks', from: 'main-content', to: 'modpacks-view', kind: 'hierarchy', label: 'view: Modpacks' },
  { id: 'e-main-activity', from: 'main-content', to: 'activity-view', kind: 'hierarchy', label: 'view: Activity' },
  { id: 'e-main-settings', from: 'main-content', to: 'settings-view', kind: 'hierarchy', label: 'view: Settings' },
  { id: 'e-main-packdetails', from: 'main-content', to: 'pack-details', kind: 'hierarchy', label: 'pack modal' },

  // Home children & imports
  { id: 'e-home-stage', from: 'home-view', to: 'active-stage', kind: 'hierarchy', label: 'hero' },
  { id: 'e-home-quick', from: 'home-view', to: 'quick-switch', kind: 'hierarchy', label: 'shelf' },
  { id: 'e-home-popular', from: 'home-view', to: 'popular-modpacks', kind: 'hierarchy', label: 'feed' },
  { id: 'e-home-notice', from: 'home-view', to: 'noticeboard', kind: 'hierarchy', label: 'news' },
  { id: 'e-notice-article', from: 'noticeboard', to: 'article-dialog', kind: 'hierarchy', label: 'article modal' },
  { id: 'e-stage-artwork', from: 'active-stage', to: 'shared-artwork', kind: 'import', label: 'backdrop' },
  { id: 'e-popular-modrinth', from: 'popular-modpacks', to: 'service-modrinth', kind: 'import', label: 'trending API' },
  { id: 'e-popular-packimg', from: 'popular-modpacks', to: 'shared-pack-image', kind: 'import', label: 'pack icon' },
  { id: 'e-notice-data', from: 'noticeboard', to: 'data-instances', kind: 'import', label: 'newsUpdates' },

  // Instances children & imports
  { id: 'e-inst-grid', from: 'instances-view', to: 'instance-grid', kind: 'hierarchy', label: 'grid mode' },
  { id: 'e-inst-row', from: 'instances-view', to: 'instance-row', kind: 'hierarchy', label: 'list mode' },
  { id: 'e-grid-artwork', from: 'instance-grid', to: 'shared-artwork', kind: 'import', label: 'card banner' },
  { id: 'e-grid-emblem', from: 'instance-grid', to: 'shared-emblem', kind: 'import', label: 'emblem' },
  { id: 'e-row-emblem', from: 'instance-row', to: 'shared-emblem', kind: 'import', label: 'emblem' },

  // Modpacks & PackDetails children & imports
  { id: 'e-modpacks-mr', from: 'modpacks-view', to: 'modrinth-catalog', kind: 'hierarchy', label: 'Modrinth tab' },
  { id: 'e-modpacks-cf', from: 'modpacks-view', to: 'curseforge-catalog', kind: 'hierarchy', label: 'CurseForge tab' },
  { id: 'e-mr-cat-svc', from: 'modrinth-catalog', to: 'service-modrinth', kind: 'import', label: 'searchPacks' },
  { id: 'e-cf-cat-svc', from: 'curseforge-catalog', to: 'service-curseforge', kind: 'import', label: 'search proxy' },
  { id: 'e-pd-mr', from: 'pack-details', to: 'modrinth-details', kind: 'hierarchy', label: 'Modrinth' },
  { id: 'e-pd-cf', from: 'pack-details', to: 'curseforge-details', kind: 'hierarchy', label: 'CurseForge' },
  { id: 'e-pd-modal', from: 'pack-details', to: 'shared-modal', kind: 'import', label: 'dialog frame' },
  { id: 'e-mr-det-svc', from: 'modrinth-details', to: 'service-modrinth', kind: 'import', label: 'releases' },
  { id: 'e-cf-det-svc', from: 'curseforge-details', to: 'service-curseforge', kind: 'import', label: 'files' },
  { id: 'e-cf-svc-srv', from: 'service-curseforge', to: 'server-ts', kind: 'api', label: '/api/curseforge/*' },

  // Settings & Activity imports
  { id: 'e-settings-pref', from: 'settings-view', to: 'data-preferences', kind: 'import', label: 'settingGroups' },
  { id: 'e-settings-dial', from: 'settings-view', to: 'shared-memory-dial', kind: 'import', label: 'RAM slider' },
  { id: 'e-settings-toggle', from: 'settings-view', to: 'shared-toggle', kind: 'import', label: 'switches' },
  { id: 'e-settings-styles', from: 'settings-view', to: 'shared-styles', kind: 'import', label: 'card/field CSS' },
  { id: 'e-activity-icon', from: 'activity-view', to: 'shared-icon', kind: 'import', label: 'icons' },

  // InstanceEditor -> Tabs & Shared
  { id: 'e-ed-gen', from: 'instance-editor', to: 'editor-general', kind: 'hierarchy', label: 'General tab' },
  { id: 'e-ed-ver', from: 'instance-editor', to: 'editor-version', kind: 'hierarchy', label: 'Version tab' },
  { id: 'e-ed-java', from: 'instance-editor', to: 'editor-java', kind: 'hierarchy', label: 'Java/RAM tab' },
  { id: 'e-ed-content', from: 'instance-editor', to: 'editor-content', kind: 'hierarchy', label: 'Content tab' },
  { id: 'e-ed-extra', from: 'instance-editor', to: 'editor-extra', kind: 'hierarchy', label: 'Launch/Logs/Adv' },
  { id: 'e-ed-modal', from: 'instance-editor', to: 'shared-modal', kind: 'import', label: 'dialog frame' },
  { id: 'e-gen-backdrops', from: 'editor-general', to: 'data-backdrops', kind: 'import', label: 'gallery' },
  { id: 'e-java-dial', from: 'editor-java', to: 'shared-memory-dial', kind: 'import', label: 'RAM slider' },
  { id: 'e-content-cats', from: 'editor-content', to: 'data-instances', kind: 'import', label: 'contentCategories' },
  { id: 'e-extra-toggle', from: 'editor-extra', to: 'shared-toggle', kind: 'import', label: 'switches' },

  // Modals -> Shared
  { id: 'e-launch-modal', from: 'launch-dialog', to: 'shared-modal', kind: 'import', label: 'dialog frame' },
  { id: 'e-account-modal', from: 'account-dialog', to: 'shared-modal', kind: 'import', label: 'dialog frame' },
  { id: 'e-article-modal', from: 'article-dialog', to: 'shared-modal', kind: 'import', label: 'dialog frame' },

  // L4 internal links
  { id: 'e-artwork-backdrops', from: 'shared-artwork', to: 'data-backdrops', kind: 'import', label: 'resolve URL' },
  { id: 'e-backdrops-assets', from: 'data-backdrops', to: 'public-assets', kind: 'import', label: '/images/backgrounds' },
  { id: 'e-dial-format', from: 'shared-memory-dial', to: 'util-format', kind: 'import', label: 'memoryLabel' },
  { id: 'e-modal-styles', from: 'shared-modal', to: 'shared-styles', kind: 'import', label: 'buttonClass' },
  { id: 'e-modal-icon', from: 'shared-modal', to: 'shared-icon', kind: 'import', label: 'close icon' },
  { id: 'e-data-types', from: 'data-instances', to: 'types-launcher', kind: 'import', label: 'contracts' },
];

export const REPLICATION_STEPS: Array<{ step: string; title: string; files: string[]; note: string }> = [
  {
    step: '01',
    title: 'Root manifest, build config & Express proxy',
    files: ['package.json', 'vite.config.ts', 'tsconfig.json', 'server.ts', 'index.html', 'public/'],
    note: 'Set up Vite + Tailwind v4 + Express on port 3000 with @/* alias and static public/ assets.',
  },
  {
    step: '02',
    title: 'Entry styles, TypeScript contracts & utilities',
    files: ['src/index.css', 'src/main.tsx', 'src/types/launcher.ts', 'src/utils/storage.ts', 'src/utils/format.ts'],
    note: 'Define theme CSS variables, shared TypeScript interfaces, and localStorage/formatting helpers.',
  },
  {
    step: '03',
    title: 'Seed data & external modpack API clients',
    files: ['src/data/instances.ts', 'src/data/preferences.ts', 'src/data/backdrops.ts', 'src/services/modrinth.ts', 'src/services/curseforge.ts'],
    note: 'Create default instances, settings schema, biome gallery paths, and Modrinth/CurseForge fetchers.',
  },
  {
    step: '04',
    title: 'Shared UI primitives',
    files: [
      'src/Launcher/Shared/Icon.tsx',
      'src/Launcher/Shared/Modal.tsx',
      'src/Launcher/Shared/Toggle.tsx',
      'src/Launcher/Shared/MemoryDial.tsx',
      'src/Launcher/Shared/InstanceEmblem.tsx',
      'src/Launcher/Shared/InstanceArtwork.tsx',
      'src/Launcher/Shared/PackImage.tsx',
      'src/Launcher/Shared/ToastNotification.tsx',
      'src/Launcher/Shared/styles.ts',
    ],
    note: 'Build reusable accessible controls before assembling feature pages.',
  },
  {
    step: '05',
    title: 'Root Launcher shell, sidebar, dock & modals',
    files: [
      'src/Launcher/Launcher.tsx',
      'Visuals.tsx',
      'src/Launcher/Sidebar/*',
      'src/Launcher/MainContent/MainContent.tsx',
      'src/Launcher/LaunchDock/*',
      'src/Launcher/LaunchDialog/LaunchDialog.tsx',
      'src/Launcher/AccountDialog/AccountDialog.tsx',
      'src/Launcher/InstanceEditor/*',
    ],
    note: 'Wire central state in Launcher.tsx and connect Sidebar, LaunchDock, MainContent, and modal overlays.',
  },
  {
    step: '06',
    title: 'Feature views inside MainContent',
    files: [
      'src/Launcher/MainContent/Home/*',
      'src/Launcher/MainContent/Instances/*',
      'src/Launcher/MainContent/Modpacks/*',
      'src/Launcher/MainContent/PackDetails/*',
      'src/Launcher/MainContent/Activity/Activity.tsx',
      'src/Launcher/MainContent/Settings/Settings.tsx',
    ],
    note: 'Implement each workspace page and mount it inside MainContent.tsx.',
  },
];

// Pure helpers exported for deterministic testing & rendering
export function filterHierarchyNodes(
  nodes: VisualNode[],
  query: string,
  category: 'all' | VisualNodeCategory,
): VisualNode[] {
  const q = query.trim().toLowerCase();
  return nodes.filter(node => {
    if (category !== 'all' && node.category !== category) return false;
    if (!q) return true;
    return (
      node.label.toLowerCase().includes(q) ||
      node.path.toLowerCase().includes(q) ||
      node.folder.toLowerCase().includes(q) ||
      node.summary.toLowerCase().includes(q) ||
      node.whereSeen.toLowerCase().includes(q) ||
      node.uiParts.some(p => p.toLowerCase().includes(q)) ||
      node.kind.toLowerCase().includes(q)
    );
  });
}

export function getConnectedSubgraph(
  nodeId: string | null,
  edges: VisualEdge[],
  edgeFilter: 'all' | VisualEdgeKind,
): { nodeIds: Set<string>; edgeIds: Set<string>; upstreamIds: string[]; downstreamIds: string[] } {
  const nodeIds = new Set<string>();
  const edgeIds = new Set<string>();
  const upstreamSet = new Set<string>();
  const downstreamSet = new Set<string>();

  if (!nodeId) {
    return { nodeIds, edgeIds, upstreamIds: [], downstreamIds: [] };
  }

  nodeIds.add(nodeId);
  for (const edge of edges) {
    if (edgeFilter !== 'all' && edge.kind !== edgeFilter) continue;
    if (edge.from === nodeId) {
      nodeIds.add(edge.to);
      edgeIds.add(edge.id);
      downstreamSet.add(edge.to);
    } else if (edge.to === nodeId) {
      nodeIds.add(edge.from);
      edgeIds.add(edge.id);
      upstreamSet.add(edge.from);
    }
  }

  return {
    nodeIds,
    edgeIds,
    upstreamIds: Array.from(upstreamSet),
    downstreamIds: Array.from(downstreamSet),
  };
}

export function computeHierarchyLayout(options: {
  visibleNodeIds: Set<string>;
  collapsedGroups: Set<string>;
  selectedId: string | null;
  edgeFilter: 'all' | VisualEdgeKind;
  isolateSelected: boolean;
}): GraphLayoutResult {
  const { visibleNodeIds, collapsedGroups, selectedId, edgeFilter, isolateSelected } = options;

  const NODE_W = 210;
  const NODE_H = 54;
  const NODE_GAP_Y = 7;
  const GROUP_PAD_X = 10;
  const GROUP_HEAD_H = 30;
  const GROUP_PAD_BOTTOM = 10;
  const GROUP_GAP_Y = 12;
  const COL_GAP_X = 82;
  const START_X = 32;
  const START_Y = 68;

  const colWidth = NODE_W + GROUP_PAD_X * 2;
  const levels: VisualNodeLevel[] = [0, 1, 2, 3, 4];

  const levelColumns = levels.map(level => ({
    level,
    title: LEVEL_META[level].title,
    subtitle: LEVEL_META[level].subtitle,
    x: START_X + level * (colWidth + COL_GAP_X),
    width: colWidth,
  }));

  const nodeMap = new Map(ARCHITECTURE_NODES.map(n => [n.id, n]));
  const positionedNodes: PositionedNode[] = [];
  const positionedGroups: PositionedGroup[] = [];
  const nodePosMap = new Map<string, PositionedNode>();

  let maxBottom = 640;

  for (const level of levels) {
    const colX = START_X + level * (colWidth + COL_GAP_X);
    let cursorY = START_Y;

    const groupsAtLevel = ARCHITECTURE_GROUPS.filter(g => g.level === level);

    for (const group of groupsAtLevel) {
      const matchingIds = group.nodeIds.filter(id => visibleNodeIds.has(id));
      if (matchingIds.length === 0) continue;

      const isCollapsed = collapsedGroups.has(group.id);
      const groupY = cursorY;

      if (isCollapsed) {
        const collapsedH = GROUP_HEAD_H + 8;
        positionedGroups.push({
          ...group,
          x: colX,
          y: groupY,
          width: colWidth,
          height: collapsedH,
          collapsed: true,
          visibleNodeCount: matchingIds.length,
        });
        cursorY += collapsedH + GROUP_GAP_Y;
      } else {
        let innerY = groupY + GROUP_HEAD_H + 6;
        for (const id of matchingIds) {
          const node = nodeMap.get(id);
          if (!node) continue;
          const pNode: PositionedNode = {
            ...node,
            x: colX + GROUP_PAD_X,
            y: innerY,
            width: NODE_W,
            height: NODE_H,
            groupId: group.id,
          };
          positionedNodes.push(pNode);
          nodePosMap.set(id, pNode);
          innerY += NODE_H + NODE_GAP_Y;
        }
        const totalH = innerY - NODE_GAP_Y + GROUP_PAD_BOTTOM - groupY;
        positionedGroups.push({
          ...group,
          x: colX,
          y: groupY,
          width: colWidth,
          height: totalH,
          collapsed: false,
          visibleNodeCount: matchingIds.length,
        });
        cursorY = groupY + totalH + GROUP_GAP_Y;
      }

      if (cursorY > maxBottom) {
        maxBottom = cursorY;
      }
    }
  }

  const connected = getConnectedSubgraph(selectedId, ARCHITECTURE_EDGES, edgeFilter);

  const routedEdges: GraphLayoutResult['edges'] = [];
  for (const edge of ARCHITECTURE_EDGES) {
    if (edgeFilter !== 'all' && edge.kind !== edgeFilter) continue;
    const fromNode = nodePosMap.get(edge.from);
    const toNode = nodePosMap.get(edge.to);
    if (!fromNode || !toNode) continue;

    const sameColumn = fromNode.level === toNode.level;
    const reverseFlow = fromNode.level > toNode.level;

    let x1 = fromNode.x + fromNode.width;
    let y1 = fromNode.y + fromNode.height / 2;
    let x2 = toNode.x;
    let y2 = toNode.y + toNode.height / 2;

    if (sameColumn) {
      x1 = fromNode.x + fromNode.width;
      x2 = toNode.x + toNode.width;
    } else if (reverseFlow) {
      x1 = fromNode.x;
      x2 = toNode.x + toNode.width;
    }

    const highlighted = Boolean(selectedId && connected.edgeIds.has(edge.id));
    const dimmed = Boolean(selectedId && (isolateSelected || connected.edgeIds.size > 0) && !highlighted);

    routedEdges.push({
      ...edge,
      x1,
      y1,
      x2,
      y2,
      highlighted,
      dimmed,
    });
  }

  const totalWidth = START_X * 2 + levels.length * colWidth + (levels.length - 1) * COL_GAP_X;
  const totalHeight = Math.max(660, maxBottom + 36);

  return {
    nodes: positionedNodes,
    groups: positionedGroups,
    edges: routedEdges,
    width: totalWidth,
    height: totalHeight,
    levelColumns,
  };
}

// Self-contained inline SVG icons (zero external dependencies)
function VisualsSvgIcon({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const paths: Record<string, string> = {
    graph:
      'M6 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7.7 8.2 10.6 15.2M16.3 8.2 13.4 15.2M8 7h8',
    tree: 'M5 4v14h5M5 10h5m4-7h6v4h-6Zm0 6h6v4h-6Zm0 6h6v4h-6Z',
    search: 'M19.5 19.5 15 15m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    copy: 'M8.5 8.5h11.5V20H8.5ZM15.5 8.5V4H4v11.5h4.5',
    check: 'm5 12.5 4.2 4.2L19 7',
    folder: 'M3.5 6.5h6.2l2 2.5h8.8v10.5h-17Z',
    chevron: 'm9.5 6 6 6-6 6',
    arrowRight: 'M5 12h14m-5-5 5 5-5 5',
    arrowLeft: 'M19 12H5m5-5-5 5 5 5',
    close: 'm6.5 6.5 11 11M6.5 17.5l11-11',
    layers: 'm12 3.5 8.5 4.5-8.5 4.5-8.5-4.5Zm-8.5 8.5 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5L20.5 16',
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={paths[name] || paths.graph} />
    </svg>
  );
}

// Sidebar Section placed right below the Settings button
export function VisualsSidebarSection({ active, onSelect }: { active: boolean; onSelect: () => void }) {
  return (
    <section aria-label="Visuals" className="min-w-0">
      <div className="rail-divider" role="separator" />
      <div className="hidden min-[58rem]:flex items-center justify-between px-2 py-0.5 mt-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#a69c8e]/85">
        <span>Visuals</span>
      </div>
      <nav aria-label="Visuals navigation" className="flint-navigation mt-0.5">
        <button
          type="button"
          onClick={onSelect}
          aria-label="Visuals"
          aria-current={active ? 'page' : undefined}
        >
          <span className="rail-slot">
            <VisualsSvgIcon name="graph" className="h-[17px] w-[17px]" />
          </span>
          <span>Visuals</span>
        </button>
      </nav>
    </section>
  );
}

function buildEdgePath(edge: GraphLayoutResult['edges'][number]): string {
  const { x1, y1, x2, y2, from, to } = edge;
  if (from === to) return '';

  // Same-column loop arc on the right edge
  if (Math.abs(x1 - x2) < 4) {
    const bulge = Math.min(72, 28 + Math.abs(y2 - y1) * 0.18);
    return `M ${x1} ${y1} C ${x1 + bulge} ${y1}, ${x2 + bulge} ${y2}, ${x2} ${y2}`;
  }

  // Right-to-left reverse link (e.g. service -> server.ts) arcs smoothly below/above
  if (x1 > x2) {
    const arcOffset = Math.min(90, Math.abs(x1 - x2) * 0.16);
    return `M ${x1} ${y1} C ${x1 - arcOffset} ${y1 + 48}, ${x2 + arcOffset} ${y2 + 48}, ${x2} ${y2}`;
  }

  const dx = Math.max(36, (x2 - x1) * 0.48);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function kindLabel(kind: VisualNodeKind): string {
  switch (kind) {
    case 'config':
      return 'Config';
    case 'server':
      return 'Backend';
    case 'entry':
      return 'Entry';
    case 'shell':
      return 'App Shell';
    case 'view':
      return 'Page View';
    case 'modal':
      return 'Modal';
    case 'component':
      return 'Component';
    case 'data':
      return 'Data';
    case 'service':
      return 'API Service';
    case 'types':
      return 'Types';
    case 'util':
      return 'Utility';
    case 'assets':
      return 'Assets';
  }
}

function kindDotColor(kind: VisualNodeKind): string {
  switch (kind) {
    case 'shell':
    case 'entry':
      return '#e4bd85';
    case 'view':
    case 'component':
      return '#7ed495';
    case 'modal':
      return '#f0a97a';
    case 'server':
    case 'service':
      return '#7ec4cf';
    case 'data':
    case 'types':
    case 'util':
      return '#c5b4e3';
    default:
      return '#9e9589';
  }
}

function NodeVisualPreview({ node }: { node: VisualNode }) {
  const renderBlueprint = () => {
    switch (node.previewKind) {
      case 'pack-details-modal': {
        const isCf = node.id === 'curseforge-details';
        return (
          <div className="relative rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2.5">
            <div className="mx-auto overflow-hidden rounded-md border border-[var(--line-strong)] bg-[var(--modal)] shadow-lg">
              <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1.5">
                <span className="truncate font-['Outfit'] text-[11px] font-semibold text-[var(--ink)]">
                  {isCf ? 'All the Mods 10' : 'Fabulously Optimized'}
                </span>
                <span className="text-[10px] text-[var(--muted)]">✕</span>
              </div>
              <div className="space-y-2 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded border border-[var(--line-strong)] bg-[var(--inset)] text-[10px] font-semibold text-[var(--gold)]">
                    IMG
                  </div>
                  <div className="min-w-0">
                    <div className={`text-[10px] font-semibold ${isCf ? 'text-[#f1b398]' : 'text-[var(--green)]'}`}>
                      {isCf ? 'CurseForge' : 'Modrinth'}
                    </div>
                    <div className="truncate text-[9px] text-[var(--muted)]">by Author · 4.2M downloads</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded bg-white/15" />
                  <div className="h-1.5 w-4/5 rounded bg-white/10" />
                </div>
                <div className="space-y-1.5 rounded border border-[var(--line)] bg-[var(--inset)] p-2">
                  <div className="text-[9px] font-semibold text-[var(--ink-soft)]">Choose a release</div>
                  <div className="flex items-center justify-between rounded border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[9px] text-[var(--ink)]">
                    <span>v6.2.1 · release</span>
                    <span className="text-[var(--muted)]">▾</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[8.5px] font-mono text-[var(--muted)]">
                    <span>{isCf ? 'NeoForge' : 'Fabric'}</span>
                    <span>·</span>
                    <span>1.21.4</span>
                    <span>·</span>
                    <span>14.2 MB</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="rounded bg-[var(--green)] px-2 py-1 text-[9px] font-semibold text-[#0b1c0e]">
                    + Add as instance
                  </span>
                  <span className="rounded border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[9px] text-[var(--ink-soft)]">
                    {isCf ? 'Download .zip' : 'Download .mrpack'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'instance-editor-modal':
        return (
          <div className="rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2">
            <div className="overflow-hidden rounded-md border border-[var(--line-strong)] bg-[var(--modal)]">
              <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1.5">
                <span className="text-[10px] font-semibold text-[var(--ink)]">Edit instance</span>
                <span className="text-[10px] text-[var(--muted)]">✕</span>
              </div>
              <div className="space-y-2 p-2">
                <div className="flex items-center gap-2 rounded border border-[var(--line)] bg-[var(--inset)] px-2 py-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded bg-[var(--panel)] text-[9px] text-[var(--green)]">
                    ◆
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[10px] font-semibold text-[var(--ink)]">Survival 1.21.4</div>
                    <div className="truncate font-mono text-[8.5px] text-[var(--muted)]">
                      1.21.4 · Fabric · 4 GB default
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2">
                  <div className="space-y-0.5 text-[8.5px]">
                    {['General', 'Game version', 'Mods & packs', 'Worlds & files', 'Java & memory', 'Launch…'].map(
                      (t, i) => (
                        <div
                          key={t}
                          className={`truncate rounded px-1.5 py-1 ${
                            i === 0
                              ? 'border border-[var(--line-strong)] bg-white/10 font-semibold text-[var(--gold-bright)]'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {t}
                        </div>
                      ),
                    )}
                  </div>
                  <div className="space-y-1.5 rounded border border-[var(--line)] bg-[var(--panel)] p-2">
                    <div className="text-[8.5px] text-[var(--muted)]">Active tab form</div>
                    <div className="grid grid-cols-2 gap-1">
                      <div className="h-4 rounded border border-[var(--line)] bg-[var(--inset)]" />
                      <div className="h-4 rounded border border-[var(--line)] bg-[var(--inset)]" />
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 1, 2, 3].map(n => (
                        <div
                          key={n}
                          className={`h-5 rounded border ${
                            n === 0 ? 'border-[var(--gold)] bg-white/10' : 'border-[var(--line)] bg-[var(--inset)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1.5 text-[8.5px]">
                <span className="text-[var(--muted)]">Unsaved changes</span>
                <div className="flex gap-1.5">
                  <span className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[var(--ink-soft)]">Cancel</span>
                  <span className="rounded bg-[var(--green)] px-1.5 py-0.5 font-semibold text-[#0b1c0e]">
                    Save changes
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'editor-general-tab':
        return (
          <div className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5">
            <div className="grid grid-cols-2 gap-1.5 text-[8.5px]">
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--ink)]">
                Name: Survival
              </div>
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--muted)]">
                Group: Vanilla
              </div>
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="mb-1 text-[8.5px] font-semibold text-[var(--ink-soft)]">Instance icon (4×2)</div>
              <div className="grid grid-cols-4 gap-1">
                {['Grass', 'Craft', 'Diamond', 'Amethyst'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    className={`rounded border py-1 text-center text-[8px] ${
                      idx === 0
                        ? 'border-[var(--gold)] bg-white/10 text-[var(--gold-bright)]'
                        : 'border-[var(--line)] bg-[var(--inset)] text-[var(--muted)]'
                    }`}
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="mb-1 flex justify-between text-[8.5px]">
                <span className="font-semibold text-[var(--ink-soft)]">Stage backdrop (11 biomes)</span>
                <span className="text-[var(--gold)]">Match icon</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {['Valley', 'Plains', 'Cherry', 'Alpine'].map((b, i) => (
                  <div
                    key={b}
                    className={`flex h-6 items-end rounded border px-1 pb-0.5 text-[7.5px] ${
                      i === 0
                        ? 'border-[var(--gold)] bg-gradient-to-t from-black/80 to-[#395b45] text-[var(--gold-bright)]'
                        : 'border-[var(--line)] bg-gradient-to-t from-black/80 to-[#2e323c] text-[var(--ink-soft)]'
                    }`}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'editor-version-tab':
        return (
          <div className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5">
            <div className="grid grid-cols-2 gap-1.5 text-[8.5px]">
              {[
                ['Vanilla', 'Original game', false],
                ['Fabric', 'Lightweight', true],
                ['Forge', 'Established', false],
                ['NeoForge', 'Modern Forge', false],
              ].map(([name, desc, active]) => (
                <div
                  key={String(name)}
                  className={`rounded border px-2 py-1 ${
                    active
                      ? 'border-[var(--gold)] bg-white/10 text-[var(--ink)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                  }`}
                >
                  <div className="font-semibold">{name}</div>
                  <div className="text-[7.5px] opacity-80">{desc}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2 text-[8.5px]">
              <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--muted)]">
                Find a version…
              </div>
              <span className="text-[var(--ink-soft)]">☐ Older releases</span>
            </div>
            <div className="grid grid-cols-3 gap-1 font-mono text-[8.5px]">
              {['1.21.4', '1.21.1', '1.20.1'].map((v, idx) => (
                <div
                  key={v}
                  className={`rounded border py-1 text-center ${
                    idx === 0
                      ? 'border-[var(--gold)] bg-white/10 text-[var(--gold-bright)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                  }`}
                >
                  {idx === 0 ? `✓ ${v}` : v}
                </div>
              ))}
            </div>
          </div>
        );

      case 'editor-java-tab':
        return (
          <div className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-[8.5px]">
            <div className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5">
              <span className="font-semibold text-[var(--ink)]">Override instance memory</span>
              <span className="inline-block h-3 w-6 rounded-full bg-[var(--green)]" />
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-2">
              <div className="mb-1 text-[var(--muted)]">MemoryDial (-Xmx) + Min (-Xms) MiB</div>
              <div className="h-3 w-full rounded border border-[var(--line-strong)] bg-[var(--inset)] p-0.5">
                <div className="h-full w-2/5 rounded bg-[var(--gold)]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--ink-soft)]">
                Java 21 ▾
              </div>
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 font-mono text-[var(--muted)]">
                -XX:+UseG1GC
              </div>
            </div>
          </div>
        );

      case 'editor-content-tab':
        return (
          <div className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-[8.5px]">
            <div className="flex gap-1">
              {['Mods 14', 'Resource packs 2', 'Shaders 1'].map((tab, i) => (
                <span
                  key={tab}
                  className={`rounded border px-1.5 py-0.5 ${
                    i === 0
                      ? 'border-[var(--line-strong)] bg-white/10 text-[var(--ink)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>
            <div className="space-y-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              {[
                ['sodium-fabric.jar', 'Enabled', true],
                ['iris-shaders.jar', 'Disabled', false],
              ].map(([file, st, on]) => (
                <div key={String(file)} className="flex items-center justify-between rounded bg-[var(--inset)] px-2 py-1">
                  <span className="font-mono text-[var(--ink)]">{file}</span>
                  <span className="flex items-center gap-1.5">
                    <span className={on ? 'text-[var(--green)]' : 'text-[var(--muted)]'}>{st}</span>
                    <span className="text-[var(--muted)]">✕</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="rounded border border-dashed border-[var(--line-strong)] bg-[var(--panel)] py-1.5 text-center text-[var(--gold)]">
              + Add .jar / .zip files
            </div>
          </div>
        );

      case 'editor-extra-tab':
        return (
          <div className="grid grid-cols-2 gap-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-[8.5px]">
            {[
              ['LaunchTab', 'Resolution · Fullscreen · Server IP'],
              ['ConsoleLogsTab', 'Show rule · Max lines · Log box'],
              ['AdvancedTab', 'Working dir · Pre/Post shell hooks'],
              ['ImportExportTab', 'Copy profile · .json Import/Export'],
            ].map(([title, sub]) => (
              <div key={title} className="rounded border border-[var(--line)] bg-[var(--panel)] p-2">
                <div className="font-mono font-semibold text-[var(--gold-bright)]">{title}</div>
                <div className="mt-0.5 text-[8px] leading-tight text-[var(--muted)]">{sub}</div>
              </div>
            ))}
          </div>
        );

      case 'shell-root':
        return (
          <div className="grid grid-cols-[58px_minmax(0,1fr)] gap-1.5 overflow-hidden rounded-md border border-[var(--line)] bg-[var(--inset)] p-2">
            <div className="flex flex-col justify-between rounded border border-[var(--line)] bg-[#141311] p-1.5 text-[8px]">
              <div>
                <div className="mb-1.5 font-semibold text-[var(--gold)]">Glint</div>
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded bg-white/15" />
                  <div className="h-1.5 w-4/5 rounded bg-white/10" />
                  <div className="h-1.5 w-full rounded bg-white/10" />
                </div>
              </div>
              <div className="mt-4 rounded border border-[var(--line)] px-1 py-0.5 text-[7px] text-[var(--muted)]">
                Steve
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="relative rounded border border-[var(--line)] bg-[var(--panel)] p-2 text-[8.5px]">
                <div className="font-semibold text-[var(--ink)]">MainContent</div>
                <div className="text-[8px] text-[var(--muted)]">Active page (Home, Instances…)</div>
                <div className="mt-1.5 rounded border border-dashed border-[var(--gold)]/50 bg-black/30 px-1.5 py-0.5 text-[7.5px] text-[var(--gold)]">
                  + Modals &amp; ToastNotification overlay
                </div>
              </div>
              <div className="flex items-center justify-between rounded border border-[var(--line-strong)] bg-[#181614] px-2 py-1 text-[8.5px]">
                <span className="text-[var(--ink-soft)]">LaunchDock (active instance)</span>
                <span className="rounded bg-[var(--green)] px-1.5 py-0.5 font-semibold text-[#0b1c0e]">Play</span>
              </div>
            </div>
          </div>
        );

      case 'visuals-view':
        return (
          <div className="overflow-hidden rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="mb-1.5 flex items-center justify-between border-b border-[var(--line)] pb-1">
              <span className="font-semibold text-[var(--ink)]">Visuals Workspace</span>
              <span className="text-[var(--gold)]">Graph · Tree · Build Order</span>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-1.5">
              <div className="grid grid-cols-3 gap-1 rounded border border-[var(--line)] bg-[#12110f] p-1.5">
                {['L0-L1', 'L2 Shell', 'L3-L4'].map(col => (
                  <div key={col} className="space-y-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1">
                    <div className="text-[7.5px] text-[var(--gold)]">{col}</div>
                    <div className="h-2.5 rounded bg-white/10" />
                    <div className="h-2.5 rounded bg-white/10" />
                  </div>
                ))}
              </div>
              <div className="rounded border border-[var(--gold)]/40 bg-[var(--panel)] p-1.5">
                <div className="font-semibold text-[var(--ink)]">Inspector</div>
                <div className="mt-1 h-5 rounded border border-[var(--line)] bg-[var(--inset)]" />
                <div className="mt-1 h-2 rounded bg-white/10" />
              </div>
            </div>
          </div>
        );

      case 'sidebar':
        return (
          <div className="mx-auto w-44 max-w-full rounded-md border border-[var(--line-strong)] bg-[#141311] p-2 text-[8.5px]">
            <div className="mb-1.5 flex items-center gap-1.5 border-b border-[var(--line)] pb-1.5">
              <span className="grid h-4 w-4 place-items-center rounded border border-[var(--gold)]/30 bg-[#261f16] text-[7px] text-[var(--gold)]">
                ◆
              </span>
              <div>
                <div className="font-bold text-[var(--ink)]">Glint</div>
                <div className="text-[7px] text-[var(--muted)]">Minecraft Launcher</div>
              </div>
            </div>
            <div className="space-y-0.5 border-b border-[var(--line)] pb-1.5">
              {['Home', 'Instances (4)', 'Modpacks'].map((item, i) => (
                <div
                  key={item}
                  className={`rounded px-1.5 py-0.5 ${
                    i === 0 ? 'bg-white/10 text-[var(--gold-bright)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="my-1.5 border-b border-[var(--line)] pb-1.5 text-[8px] text-[var(--muted)]">
              <div className="mb-0.5 font-semibold uppercase tracking-wide">Your instances</div>
              <div className="text-[var(--ink-soft)]">• Survival 1.21.4 ✓</div>
              <div>• Fabric OptiFine</div>
            </div>
            <div className="space-y-0.5 border-b border-[var(--line)] pb-1.5 text-[var(--muted)]">
              <div>Activity · Settings</div>
              <div className="text-[var(--gold)]">Visuals</div>
            </div>
            <div className="mt-1.5 flex items-center justify-between rounded border border-[var(--line)] bg-[var(--inset)] px-1.5 py-1 text-[8px]">
              <span className="text-[var(--ink)]">S · Steve</span>
              <span className="text-[var(--muted)]">›</span>
            </div>
          </div>
        );

      case 'sidebar-nav':
        return (
          <div className="mx-auto w-48 max-w-full space-y-1 rounded-md border border-[var(--line)] bg-[#141311] p-2 text-[9px]">
            {[
              ['Home', null, true],
              ['Instances', '4', false],
              ['Modpacks', null, false],
            ].map(([lbl, count, active]) => (
              <div
                key={String(lbl)}
                className={`flex items-center justify-between rounded px-2 py-1 ${
                  active
                    ? 'bg-white/10 font-semibold text-[var(--gold-bright)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                <span>□ {lbl}</span>
                {count && <span className="font-mono text-[8.5px]">{count}</span>}
              </div>
            ))}
          </div>
        );

      case 'quick-instances':
        return (
          <div className="mx-auto w-52 max-w-full space-y-1 rounded-md border border-[var(--line)] bg-[#141311] p-2 text-[8.5px]">
            <div className="flex items-center justify-between text-[var(--muted)]">
              <span className="font-semibold uppercase">Your instances</span>
              <span>+</span>
            </div>
            {[
              ['Survival 1.21.4', '✓', true],
              ['Fabric Modded', '1.21.1', false],
              ['Create Tech', '1.20.1', false],
            ].map(([name, right, sel]) => (
              <div
                key={String(name)}
                className={`flex items-center justify-between rounded px-1.5 py-1 ${
                  sel ? 'bg-white/10 text-[var(--ink)]' : 'text-[var(--muted)]'
                }`}
              >
                <span>◆ {name}</span>
                <span className={sel ? 'text-[var(--green)]' : ''}>{right} ▶</span>
              </div>
            ))}
            <div className="pt-0.5 text-[var(--gold)]">+ Create instance</div>
          </div>
        );

      case 'main-content':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-[8.5px]">
            <div className="flex flex-wrap gap-1">
              {['Play → Home', 'Instances', 'Modpacks (cached)', 'Activity', 'Settings', 'Visuals'].map((tab, i) => (
                <span
                  key={tab}
                  className={`rounded border px-1.5 py-0.5 ${
                    i === 0
                      ? 'border-[var(--gold)] bg-white/10 text-[var(--gold-bright)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-2">
              <div className="text-[var(--ink)]">Active workspace viewport</div>
              <div className="mt-1 rounded border border-dashed border-[var(--gold)]/50 px-2 py-1 text-[8px] text-[var(--gold)]">
                If selectedPack != null → mounts PackDetails Modal
              </div>
            </div>
          </div>
        );

      case 'launch-dock':
        return (
          <div className="flex items-center justify-between gap-2 rounded-md border border-[var(--line-strong)] bg-[#191714] px-2.5 py-2 text-[8.5px]">
            <div className="flex min-w-0 items-center gap-2">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded border border-[var(--line-strong)] bg-[var(--inset)] text-[var(--green)]">
                ◆
              </div>
              <div className="min-w-0">
                <div className="text-[7.5px] uppercase text-[var(--muted)]">Active instance</div>
                <div className="truncate font-semibold text-[var(--ink)]">Vanilla 1.21.4 ▾</div>
                <div className="truncate text-[8px] text-[var(--muted)]">4 GB RAM · Last played</div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="rounded border border-[var(--line)] px-1.5 py-1 text-[var(--ink-soft)]">Mods</span>
              <span className="rounded border border-[var(--line)] px-1.5 py-1 text-[var(--ink-soft)]">Configure</span>
              <span className="rounded bg-[var(--green)] px-2 py-1 font-semibold text-[#0b1c0e]">▶ Play</span>
            </div>
          </div>
        );

      case 'instance-picker':
        return (
          <div className="mx-auto w-56 max-w-full space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="overflow-hidden rounded border border-[var(--line-strong)] bg-[var(--modal)] shadow-md">
              <div className="flex justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2 py-1 text-[var(--ink)]">
                <span className="font-semibold">Choose your instance</span>
                <span className="text-[var(--muted)]">4 instances</span>
              </div>
              <div className="p-1.5">
                <div className="mb-1 rounded border border-[var(--line)] bg-[var(--inset)] px-1.5 py-0.5 text-[var(--muted)]">
                  🔍 Name, version, or loader…
                </div>
                <div className="flex items-center justify-between rounded border border-[var(--line-strong)] bg-[var(--panel-elevated)] px-1.5 py-1">
                  <span className="text-[var(--ink)]">Vanilla 1.21.4</span>
                  <span className="text-[var(--green)]">✓ Selected</span>
                </div>
                <div className="px-1.5 py-1 text-[var(--muted)]">Fabric Modded · 1.21.1</div>
              </div>
              <div className="border-t border-[var(--line)] bg-[var(--chrome-sub)] px-2 py-1 text-right text-[var(--gold)]">
                Manage instances ›
              </div>
            </div>
            <div className="rounded border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[var(--ink)]">
              Trigger: Vanilla 1.21.4 ▾
            </div>
          </div>
        );

      case 'home-page':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8px]">
            <div className="flex items-center justify-between rounded border border-[var(--line-strong)] bg-gradient-to-r from-[#243028] to-[#1a1815] px-2 py-2">
              <span className="font-semibold text-[var(--ink)]">ActiveStage (Hero Banner)</span>
              <span className="text-[var(--gold)]">Mods · Worlds · Configure</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="rounded border border-[var(--line)] bg-[var(--panel)] py-1 text-center text-[var(--ink-soft)]">
                  Quick {n}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
                <div className="font-semibold text-[var(--ink)]">PopularModpacks</div>
                <div className="mt-1 space-y-0.5 text-[var(--muted)]">
                  <div>• Modrinth Top #1</div>
                  <div>• Modrinth Top #2</div>
                </div>
              </div>
              <div className="rounded border border-[var(--gold)]/35 bg-[var(--panel)] p-1.5">
                <div className="font-semibold text-[var(--gold-bright)]">Noticeboard</div>
                <div className="mt-1 h-5 rounded bg-gradient-to-t from-black/80 to-[#2b372c] px-1 pt-2 text-[7.5px] text-[var(--ink)]">
                  Pale Garden Update
                </div>
              </div>
            </div>
          </div>
        );

      case 'active-stage':
        return (
          <div className="relative overflow-hidden rounded-md border border-[var(--line-strong)] bg-gradient-to-r from-[#233329] via-[#1c231e] to-[#171614] p-2.5 text-[8.5px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded border border-white/15 bg-black/40 text-[var(--green)]">
                  ◆
                </div>
                <div className="min-w-0">
                  <div className="text-[7.5px] font-semibold uppercase tracking-wide text-[var(--gold)]">
                    Armed in launch bar · Vanilla
                  </div>
                  <div className="truncate font-['Outfit'] text-[11px] font-bold text-[var(--ink)]">Survival World</div>
                  <div className="truncate text-[8px] text-[var(--ink-soft)]">Vanilla 1.21.4 · 4 GB RAM · Today</div>
                </div>
              </div>
              <div className="flex shrink-0 gap-1 text-[8px]">
                <span className="rounded border border-white/15 bg-black/40 px-1.5 py-1 text-[var(--ink)]">Mods</span>
                <span className="rounded border border-white/15 bg-black/40 px-1.5 py-1 text-[var(--ink)]">Worlds</span>
                <span className="rounded border border-white/15 bg-black/40 px-1.5 py-1 text-[var(--ink)]">Configure</span>
              </div>
            </div>
          </div>
        );

      case 'quick-switch':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Quick switch</span>
              <span className="text-[var(--gold)]">+ New instance · All instances ›</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                ['Survival', 'Vanilla 1.21.4', true],
                ['OptiFabric', 'Fabric 1.21.1', false],
                ['Create Plus', 'Forge 1.20.1', false],
                ['Skyblock', 'NeoForge 1.21', false],
              ].map(([name, meta, active]) => (
                <div
                  key={String(name)}
                  className={`flex items-center justify-between rounded border px-2 py-1.5 ${
                    active
                      ? 'border-[var(--gold)] bg-[#282219]'
                      : 'border-[var(--line)] bg-[var(--panel)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[var(--ink)]">{name}</div>
                    <div className="truncate text-[7.5px] text-[var(--muted)]">{meta}</div>
                  </div>
                  <span className="text-[var(--muted)]">⚙</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'popular-modpacks':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Popular modpacks · Modrinth</span>
              <span className="text-[var(--gold)]">Browse all ›</span>
            </div>
            {[
              ['Fabulously Optimized', 'Fabric · 12M downloads'],
              ['Better MC [FABRIC]', 'Fabric · 6.4M downloads'],
              ['Cobblemon Official', 'Fabric, NeoForge · 4.1M'],
            ].map(([title, meta]) => (
              <div
                key={title}
                className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded bg-[var(--inset)] text-[8px] text-[var(--green)]">
                    IMG
                  </span>
                  <div>
                    <div className="font-semibold text-[var(--ink)]">{title}</div>
                    <div className="text-[7.5px] text-[var(--muted)]">{meta}</div>
                  </div>
                </div>
                <span className="text-[var(--muted)]">›</span>
              </div>
            ))}
          </div>
        );

      case 'noticeboard':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--gold)]/35 bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Noticeboard</span>
              <span className="text-[var(--gold)]">✓ Mark read</span>
            </div>
            <div className="flex gap-1 text-[7.5px]">
              {['All updates', 'Minecraft', 'Launcher', 'Guides'].map((f, i) => (
                <span
                  key={f}
                  className={`rounded px-1.5 py-0.5 ${
                    i === 0 ? 'bg-white/10 text-[var(--ink)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {f}
                </span>
              ))}
            </div>
            <div className="rounded border border-[var(--line)] bg-gradient-to-t from-black/85 to-[#29362d] p-2">
              <div className="text-[7.5px] text-[var(--gold)]">Unread · Minecraft 1.21.4</div>
              <div className="font-semibold text-[var(--ink)]">The Garden Awakens</div>
              <div className="text-[7.5px] text-[var(--gold-bright)]">Read release notes ›</div>
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--ink-soft)]">
              Memory allocation guide ›
            </div>
          </div>
        );

      case 'article-dialog':
        return (
          <div className="rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2.5 text-[8.5px]">
            <div className="overflow-hidden rounded border border-[var(--line-strong)] bg-[var(--modal)]">
              <div className="flex justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1.5 font-semibold text-[var(--ink)]">
                <span>The Garden Awakens</span>
                <span className="text-[var(--muted)]">✕</span>
              </div>
              <div className="space-y-1.5 p-2.5">
                <div className="text-[var(--gold)]">Minecraft 1.21.4 · Dec 2024</div>
                <div className="h-1.5 w-full rounded bg-white/15" />
                <div className="h-1.5 w-5/6 rounded bg-white/10" />
                <div className="mt-2 rounded bg-[var(--gold)] py-1 text-center font-semibold text-[#1c150c]">
                  Official Minecraft release notes ›
                </div>
              </div>
            </div>
          </div>
        );

      case 'instances-page':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex items-center gap-1">
              <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--muted)]">
                🔍 Search instances…
              </div>
              <span className="rounded border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 text-[var(--muted)]">
                Group ▾
              </span>
              <span className="rounded border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 text-[var(--muted)]">
                Loader ▾
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Instances · 4 of 4</span>
              <span className="text-[var(--gold)]">[Grid | List] + New instance</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {['Vanilla', 'Fabric', 'Forge'].map(card => (
                <div key={card} className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5 text-center">
                  <div className="mb-1 h-4 rounded bg-gradient-to-r from-[#2c4536] to-[#1e2629]" />
                  <div className="font-semibold text-[var(--ink)]">{card}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'instance-grid':
        return (
          <div className="grid grid-cols-2 gap-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            {[
              ['Survival 1.21.4', 'Vanilla · 1.21.4', 'Selected', true],
              ['Modded Plus', 'Fabric · 14 mods', '4 GB', false],
            ].map(([title, sub, foot, sel]) => (
              <div
                key={String(title)}
                className={`overflow-hidden rounded border ${
                  sel ? 'border-[var(--gold)] bg-[#252018]' : 'border-[var(--line)] bg-[var(--panel)]'
                }`}
              >
                <div className="relative h-7 bg-gradient-to-br from-[#2d4c3b] to-[#181f24] px-1.5 pt-2 text-[9px] text-[var(--green)]">
                  ◆
                </div>
                <div className="space-y-1 p-1.5">
                  <div className="truncate font-semibold text-[var(--ink)]">{title}</div>
                  <div className="truncate text-[7.5px] text-[var(--muted)]">{sub}</div>
                  <div className="flex justify-between text-[7.5px] text-[var(--gold)]">
                    <span>Just now</span>
                    <span>{foot}</span>
                  </div>
                  <div className="flex gap-1 border-t border-[var(--line)] pt-1 text-[8px] text-[var(--muted)]">
                    <span className="text-[var(--green)]">▶</span>
                    <span>✎</span>
                    <span>⧉</span>
                    <span>🗑</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'instance-row':
        return (
          <div className="space-y-1 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex justify-between px-1 text-[7.5px] uppercase text-[var(--muted)]">
              <span>Instance</span>
              <span>Group · Memory · Actions</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded border border-[var(--gold)]/60 bg-[var(--panel)] px-2 py-1.5">
              <div className="min-w-0">
                <div className="truncate font-semibold text-[var(--ink)]">◆ Survival 1.21.4</div>
                <div className="truncate text-[7.5px] text-[var(--muted)]">Vanilla · 1.21.4 · Today</div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[8px] text-[var(--green)]">4 GB</span>
                <span className="rounded bg-[var(--green)] px-1.5 py-0.5 font-semibold text-[#0b1c0e]">Play</span>
                <span className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[var(--ink-soft)]">Edit</span>
                <span className="rounded border border-red-400/40 px-1 py-0.5 text-red-300">Confirm</span>
              </div>
            </div>
          </div>
        );

      case 'modpacks-page':
        return (
          <div className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded border border-[var(--gold)] bg-[var(--panel)] p-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--ink)]">Modrinth .mrpack</span>
                  <span className="text-[var(--green)]">Live</span>
                </div>
              </div>
              <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--muted)]">CurseForge .zip</span>
                  <span className="text-[var(--muted)]">Catalog</span>
                </div>
              </div>
            </div>
            <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-2 text-center text-[var(--muted)]">
              Active catalog browser mounted here (ModrinthCatalog or CurseForgeCatalog)
            </div>
          </div>
        );

      case 'catalog-browser': {
        const isCf = node.id === 'curseforge-catalog';
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex gap-1">
              <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--muted)]">
                🔍 {isCf ? 'Search CurseForge…' : 'Search Modrinth…'}
              </div>
              <span className="rounded border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 text-[var(--muted)]">
                1.21.4 ▾
              </span>
              <span className="rounded border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 text-[var(--muted)]">
                Loader ▾
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {['Pack A', 'Pack B'].map(p => (
                <div key={p} className="rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="grid h-5 w-5 place-items-center rounded bg-[var(--inset)] text-[7.5px] text-[var(--gold)]">
                      IMG
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[var(--ink)]">{p}</div>
                      <div className="text-[7.5px] text-[var(--muted)]">by Author</div>
                    </div>
                  </div>
                  <div className="mt-1 flex justify-between text-[7.5px] text-[var(--muted)]">
                    <span>Fabric</span>
                    <span>⬇ 1.8M</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[8px] text-[var(--muted)]">
              <span>1–12 of 4,200</span>
              <span>‹ Previous · Next ›</span>
            </div>
          </div>
        );
      }

      case 'activity-page':
        return (
          <div className="space-y-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Recent activity · 3 events</span>
              <span className="rounded border border-[var(--line)] bg-[var(--panel)] px-1.5 py-0.5 text-[var(--muted)]">
                Clear history
              </span>
            </div>
            {[
              ['Survival 1.21.4', 'Launched Vanilla 1.21.4 · 4 GB RAM', '2:14 PM'],
              ['Fabulously Optimized', 'Created Fabric 1.21.4 instance', '1:50 PM'],
            ].map(([title, detail, time]) => (
              <div
                key={title}
                className="flex items-center justify-between gap-2 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[var(--ink)]">{title}</div>
                  <div className="truncate text-[7.5px] text-[var(--muted)]">{detail}</div>
                </div>
                <span className="shrink-0 font-mono text-[8px] text-[var(--muted)]">{time}</span>
              </div>
            ))}
          </div>
        );

      case 'settings-page':
        return (
          <div className="grid grid-cols-[78px_minmax(0,1fr)] gap-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2 text-[8.5px]">
            <div className="space-y-0.5 border-r border-[var(--line)] pr-1.5">
              {['General', 'Java & RAM', 'Display', 'Diagnostics', 'Accounts'].map((c, i) => (
                <div
                  key={c}
                  className={`truncate rounded px-1.5 py-1 ${
                    i === 0 ? 'bg-white/10 font-semibold text-[var(--gold-bright)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {c}
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5">
                <span className="text-[var(--ink)]">Pre-launch checks</span>
                <span className="h-3 w-6 rounded-full bg-[var(--green)]" />
              </div>
              <div className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5">
                <span className="text-[var(--ink)]">Default page</span>
                <span className="rounded border border-[var(--line)] bg-[var(--inset)] px-1.5 py-0.5 text-[var(--muted)]">
                  Home ▾
                </span>
              </div>
            </div>
          </div>
        );

      case 'launch-dialog-modal':
        return (
          <div className="rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2.5 text-[8.5px]">
            <div className="overflow-hidden rounded border border-[var(--line-strong)] bg-[var(--modal)]">
              <div className="flex justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1 font-semibold text-[var(--ink)]">
                <span>Launching Survival</span>
                <span className="text-[var(--muted)]">✕</span>
              </div>
              <div className="space-y-2 p-2.5">
                <div className="flex items-center gap-2 rounded border border-[var(--line)] bg-[var(--inset)] p-1.5">
                  <span className="text-[var(--green)]">◆</span>
                  <div>
                    <div className="font-semibold text-[var(--ink)]">Survival 1.21.4</div>
                    <div className="text-[7.5px] text-[var(--muted)]">Vanilla · 1.21.4 · 4 GB RAM</div>
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[8px]">
                    <span className="text-[var(--green)]">Client running</span>
                    <span className="font-mono text-[var(--muted)]">100%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--inset)]">
                    <div className="h-full w-full bg-[var(--green)]" />
                  </div>
                </div>
                <div className="space-y-0.5 text-[8px] text-[var(--ink-soft)]">
                  <div>✓ Verifying Java runtime</div>
                  <div>✓ Resolving Vanilla 1.21.4</div>
                  <div>✓ Starting Minecraft client</div>
                </div>
                <div className="flex gap-1.5">
                  <span className="flex-1 rounded bg-[var(--green)] py-1 text-center font-semibold text-[#0b1c0e]">
                    Minimize
                  </span>
                  <span className="rounded border border-red-400/40 px-2 py-1 text-red-300">Stop</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'account-dialog-modal':
        return (
          <div className="rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2.5 text-[8.5px]">
            <div className="mx-auto max-w-[220px] overflow-hidden rounded border border-[var(--line-strong)] bg-[var(--modal)]">
              <div className="flex justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1 font-semibold text-[var(--ink)]">
                <span>Hello, Steve.</span>
                <span className="text-[var(--muted)]">✕</span>
              </div>
              <div className="space-y-1.5 p-2.5">
                <div className="font-semibold text-[var(--ink)]">
                  Steve <span className="font-normal text-[var(--muted)]">· Local profile</span>
                </div>
                <div className="text-[8px] text-[var(--muted)]">Offline profile &amp; broker info…</div>
                <div className="rounded bg-[var(--gold)] py-1 text-center font-semibold text-[#1c150c]">Done</div>
              </div>
            </div>
          </div>
        );

      case 'shared-modal':
        return (
          <div className="rounded-md border border-[var(--line)] bg-[#0f0e0c] p-2.5 text-[8.5px]">
            <div className="overflow-hidden rounded border border-[var(--line-strong)] bg-[var(--modal)]">
              <div className="flex justify-between border-b border-[var(--line)] bg-[var(--chrome-sub)] px-2.5 py-1 font-semibold text-[var(--ink)]">
                <span>title prop</span>
                <span className="text-[var(--muted)]">✕ close()</span>
              </div>
              <div className="border-b border-dashed border-[var(--line)] p-3 text-center text-[var(--ink-soft)]">
                children slot (scrollable)
              </div>
              <div className="bg-[var(--chrome-sub)] px-2.5 py-1 text-right text-[var(--muted)]">optional footer prop</div>
            </div>
          </div>
        );

      case 'shared-memory-dial':
        return (
          <div className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-[8.5px]">
            <div className="min-w-0 flex-1">
              <div className="relative flex h-8 items-center rounded border border-[var(--line-strong)] bg-[#141210] px-2">
                <div className="flex w-full items-center justify-between">
                  {Array.from({ length: 13 }, (_, i) => (
                    <span
                      key={i}
                      className={`w-px ${i % 4 === 0 ? 'h-3.5 bg-[var(--muted)]/60' : 'h-2 bg-[var(--muted)]/25'}`}
                    />
                  ))}
                </div>
                <span className="absolute left-[36%] h-5 w-2 rounded-sm border border-[#f4d6a6] bg-[var(--gold)]" />
              </div>
              <div className="mt-1 flex justify-between font-mono text-[7.5px] text-[var(--muted)]">
                <span>512</span>
                <span>8,192</span>
                <span>16,384 MiB</span>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="rounded border border-[var(--line-strong)] bg-[#141210] px-2 py-1 font-mono text-[var(--ink)]">
                4096 <span className="text-[var(--muted)]">MiB</span>
              </div>
              <div className="mt-0.5 font-mono text-[7.5px] text-[var(--muted)]">4 GB</div>
            </div>
          </div>
        );

      case 'shared-toggle':
        return (
          <div className="flex items-center justify-around rounded-md border border-[var(--line)] bg-[var(--inset)] p-3 text-[9px]">
            <div className="flex items-center gap-2">
              <span className="relative h-5 w-9 rounded-full border border-[var(--line-strong)] bg-[var(--panel)]">
                <span className="absolute top-0.5 left-0.5 h-3.5 w-3.5 rounded-full bg-[#939da8]" />
              </span>
              <span className="text-[var(--muted)]">Off (false)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative h-5 w-9 rounded-full border border-[var(--green-border)] bg-[var(--green)]">
                <span className="absolute top-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#0b1c0e]" />
              </span>
              <span className="text-[var(--green)]">On (true)</span>
            </div>
          </div>
        );

      case 'shared-toast':
        return (
          <div className="flex justify-end rounded-md border border-[var(--line)] bg-[var(--inset)] p-3 text-[9px]">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line-strong)] bg-[var(--modal)] px-3 py-1.5 text-[var(--ink)] shadow-md">
              <span className="text-[var(--green)]">✓</span>
              <span>Saved “Survival 1.21.4”.</span>
            </div>
          </div>
        );

      case 'shared-visual-atom':
        return (
          <div className="grid grid-cols-4 gap-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-center text-[8px]">
            {node.id === 'shared-emblem'
              ? ['Overworld', 'Workbench', 'Diamond', 'Amethyst', 'Redstone', 'Ender', 'Pickaxe', 'Elixir'].map(item => (
                  <div key={item} className="rounded border border-[var(--line)] bg-[var(--panel)] py-1 text-[var(--ink-soft)]">
                    {item}
                  </div>
                ))
              : node.id === 'shared-artwork'
                ? ['Alpine', 'Cherry', 'Pale Garden', 'Deepslate'].map(b => (
                    <div
                      key={b}
                      className="rounded border border-[var(--line)] bg-gradient-to-br from-[#2b4235] to-[#17191f] py-2 text-[var(--ink)]"
                    >
                      {b}
                    </div>
                  ))
                : node.id === 'shared-pack-image'
                  ? [
                      ['CDN OK', '<img>'],
                      ['Missing', '📦 box'],
                      ['Blocked Host', '📦 box'],
                      ['Img Error', '📦 box'],
                    ].map(([st, out]) => (
                      <div key={st} className="rounded border border-[var(--line)] bg-[var(--panel)] py-1.5">
                        <div className="font-semibold text-[var(--ink)]">{out}</div>
                        <div className="text-[7px] text-[var(--muted)]">{st}</div>
                      </div>
                    ))
                  : ['▶ play', '📦 box', '⚙ sliders', '🔍 search', '🗑 trash', '✓ check', '⬇ download', '☰ layers'].map(ic => (
                      <div key={ic} className="rounded border border-[var(--line)] bg-[var(--panel)] py-1 text-[var(--ink-soft)]">
                        {ic}
                      </div>
                    ))}
          </div>
        );

      case 'api-proxy': {
        const isModrinth = node.id === 'service-modrinth';
        return (
          <div className="flex items-center justify-between gap-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-center text-[8px]">
            <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="font-semibold text-[var(--ink)]">React UI</div>
              <div className="text-[7.5px] text-[var(--muted)]">Catalog &amp; Details</div>
            </div>
            <span className="text-[var(--gold)]">→</span>
            {isModrinth ? (
              <div className="flex-1 rounded border border-[#7ed495]/40 bg-[var(--panel)] p-1.5">
                <div className="font-semibold text-[var(--green)]">modrinth.ts</div>
                <div className="text-[7.5px] text-[var(--muted)]">Direct CORS</div>
              </div>
            ) : (
              <div className="flex-1 rounded border border-[#7ec4cf]/40 bg-[var(--panel)] p-1.5">
                <div className="font-semibold text-[#7ec4cf]">Express Proxy</div>
                <div className="text-[7.5px] text-[var(--muted)]">/api/curseforge/*</div>
              </div>
            )}
            <span className="text-[var(--gold)]">→</span>
            <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="font-semibold text-[var(--ink)]">{isModrinth ? 'Modrinth v2' : 'CurseForge v1'}</div>
              <div className="text-[7.5px] text-[var(--muted)]">{isModrinth ? 'JSON + .mrpack' : 'Key + .zip stream'}</div>
            </div>
          </div>
        );
      }

      case 'data-contract':
        return (
          <div className="space-y-1 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 font-mono text-[8.5px]">
            <div className="text-[var(--muted)]">Module exports &amp; structure</div>
            {node.exportsList.slice(0, 4).map(exp => (
              <div
                key={exp}
                className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[var(--ink-soft)]"
              >
                <span className="truncate">{exp}</span>
                <span className="text-[var(--gold)]">export</span>
              </div>
            ))}
          </div>
        );

      case 'boot-config':
        return (
          <div className="flex items-center justify-between gap-1.5 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5 text-center text-[8px]">
            <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="font-mono font-semibold text-[#9ec5e8]">Build / Host</div>
              <div className="text-[7.5px] text-[var(--muted)]">Vite + Express</div>
            </div>
            <span className="text-[var(--gold)]">→</span>
            <div className="flex-1 rounded border border-[var(--gold)]/50 bg-[var(--panel)] p-1.5">
              <div className="font-mono font-semibold text-[var(--gold-bright)]">{node.label}</div>
              <div className="text-[7.5px] text-[var(--muted)]">{node.path}</div>
            </div>
            <span className="text-[var(--gold)]">→</span>
            <div className="flex-1 rounded border border-[var(--line)] bg-[var(--panel)] p-1.5">
              <div className="font-mono font-semibold text-[var(--green)]">&lt;Launcher /&gt;</div>
              <div className="text-[7.5px] text-[var(--muted)]">Rendered DOM</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--line-strong)] bg-[#141210]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--chrome-sub)] px-3 py-1.5">
        <span className="text-[11px] font-semibold text-[var(--ink-soft)]">Visual blueprint</span>
        <span className="truncate font-mono text-[10.5px] text-[var(--gold)]">{node.previewCaption}</span>
      </div>
      <div className="p-2.5">{renderBlueprint()}</div>
    </div>
  );
}

export function Visuals() {
  const [viewMode, setViewMode] = useState<'graph' | 'tree' | 'blueprint'>('graph');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | VisualNodeCategory>('all');
  const [edgeFilter, setEdgeFilter] = useState<'all' | VisualEdgeKind>('all');
  const [selectedId, setSelectedId] = useState<string>('launcher');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Pan & zoom state for the interactive graph viewport
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.84);
  const [pan, setPan] = useState({ x: 16, y: 12 });
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const filteredNodes = useMemo(
    () => filterHierarchyNodes(ARCHITECTURE_NODES, query, category),
    [query, category],
  );
  const visibleNodeIds = useMemo(() => new Set(filteredNodes.map(n => n.id)), [filteredNodes]);

  const activeFocusId = hoveredId || selectedId;

  const layout = useMemo(
    () =>
      computeHierarchyLayout({
        visibleNodeIds,
        collapsedGroups,
        selectedId: activeFocusId,
        edgeFilter,
        isolateSelected,
      }),
    [visibleNodeIds, collapsedGroups, activeFocusId, edgeFilter, isolateSelected],
  );

  const selectedNode = useMemo(
    () => ARCHITECTURE_NODES.find(n => n.id === selectedId) ?? ARCHITECTURE_NODES[0],
    [selectedId],
  );

  const selectedConnections = useMemo(
    () => getConnectedSubgraph(selectedNode.id, ARCHITECTURE_EDGES, edgeFilter),
    [selectedNode.id, edgeFilter],
  );

  const nodeLookup = useMemo(() => new Map(ARCHITECTURE_NODES.map(n => [n.id, n])), []);

  // Compute node-to-node connection counts for badges
  const connectionCounts = useMemo(() => {
    const counts = new Map<string, { inCount: number; outCount: number }>();
    for (const node of ARCHITECTURE_NODES) counts.set(node.id, { inCount: 0, outCount: 0 });
    for (const edge of ARCHITECTURE_EDGES) {
      const fromEntry = counts.get(edge.from);
      const toEntry = counts.get(edge.to);
      if (fromEntry) fromEntry.outCount += 1;
      if (toEntry) toEntry.inCount += 1;
    }
    return counts;
  }, []);

  const fitGraphToViewport = useCallback(() => {
    const el = viewportRef.current;
    if (!el) {
      setZoom(0.75);
      setPan({ x: 16, y: 12 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const scaleX = (rect.width - 24) / layout.width;
    const scaleY = (rect.height - 24) / layout.height;
    const nextZoom = Math.max(0.38, Math.min(1.0, Number(Math.min(scaleX, scaleY).toFixed(2))));
    const offsetX = Math.max(12, Math.round((rect.width - layout.width * nextZoom) / 2));
    setZoom(nextZoom);
    setPan({ x: offsetX, y: 12 });
  }, [layout.width, layout.height]);

  const focusNode = useCallback(
    (id: string) => {
      setSelectedId(id);
      const node = nodeLookup.get(id);
      if (node) {
        // Ensure its folder group is expanded if collapsed
        const parentGroup = ARCHITECTURE_GROUPS.find(g => g.nodeIds.includes(id));
        if (parentGroup && collapsedGroups.has(parentGroup.id)) {
          setCollapsedGroups(prev => {
            const next = new Set(prev);
            next.delete(parentGroup.id);
            return next;
          });
        }
      }
      const pNode = layout.nodes.find(n => n.id === id);
      const el = viewportRef.current;
      if (pNode && el && viewMode === 'graph') {
        const rect = el.getBoundingClientRect();
        const targetZoom = Math.max(zoom, 0.85);
        const nextPanX = Math.round(rect.width / 2 - (pNode.x + pNode.width / 2) * targetZoom);
        const nextPanY = Math.round(rect.height / 2 - (pNode.y + pNode.height / 2) * targetZoom);
        setZoom(targetZoom);
        setPan({ x: nextPanX, y: nextPanY });
      }
    },
    [collapsedGroups, layout.nodes, nodeLookup, viewMode, zoom],
  );

  useEffect(() => {
    if (!copiedPath) return;
    const timer = setTimeout(() => setCopiedPath(null), 2000);
    return () => clearTimeout(timer);
  }, [copiedPath]);

  function toggleGroup(groupId: string) {
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    setPan({
      x: dragStateRef.current.originX + dx,
      y: dragStateRef.current.originY + dy,
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      // Zoom smoothly toward cursor when holding ctrl/alt or scrolling inside canvas
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        setZoom(z => Math.max(0.35, Math.min(1.5, Number((z + delta).toFixed(2)))));
      } else {
        setPan(p => ({
          x: p.x - e.deltaX,
          y: p.y - e.deltaY,
        }));
      }
    }
  }

  function copyPath(path: string) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(path);
    }
    setCopiedPath(path);
  }

  const allCollapsed = collapsedGroups.size === ARCHITECTURE_GROUPS.length;

  return (
    <div className="workspace-content flex flex-col gap-3.5" data-testid="visuals-view">
      {/* Header & Primary Mode Controls */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-['Outfit'] text-xl font-bold tracking-tight text-[var(--ink)]">
            Component &amp; File Hierarchy
          </h1>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {ARCHITECTURE_NODES.length} files across 5 hierarchy levels · Click any node to trace parents, imports, and
            how to recreate it locally
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="view-toggle" role="group" aria-label="Architecture view mode">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              aria-pressed={viewMode === 'graph'}
            >
              <VisualsSvgIcon name="graph" className="h-3.5 w-3.5" />
              <span>Graph</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              aria-pressed={viewMode === 'tree'}
            >
              <VisualsSvgIcon name="tree" className="h-3.5 w-3.5" />
              <span>Folder Tree</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('blueprint')}
              aria-pressed={viewMode === 'blueprint'}
            >
              <VisualsSvgIcon name="layers" className="h-3.5 w-3.5" />
              <span>Build Order</span>
            </button>
          </div>
        </div>
      </header>

      {/* Search & Layer Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-2.5">
        <div className="flex min-w-[13rem] flex-1 items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-2.5 focus-within:border-[var(--gold)]">
          <VisualsSvgIcon name="search" className="h-4 w-4 text-[var(--muted)]" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filter files, folders, or roles (e.g. Sidebar, curseforge, Modal)..."
            aria-label="Filter hierarchy nodes"
            className="min-h-9 w-full bg-transparent text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Layer filter">
          {(Object.keys(CATEGORY_LABELS) as Array<'all' | VisualNodeCategory>).map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`min-h-8 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-[var(--panel-elevated)] text-[var(--gold-bright)] ring-1 ring-[var(--line-strong)]'
                  : 'text-[var(--muted)] hover:bg-white/5 hover:text-[var(--ink)]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {viewMode === 'graph' && (
          <div className="flex flex-wrap items-center gap-1 sm:border-l sm:border-[var(--line)] sm:pl-2.5" role="group" aria-label="Relationship edges">
            {(
              [
                ['all', 'All links'],
                ['hierarchy', 'Hierarchy'],
                ['import', 'Imports'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setEdgeFilter(key)}
                aria-pressed={edgeFilter === key}
                className={`min-h-8 whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors ${
                  edgeFilter === key
                    ? 'bg-white/10 text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:bg-white/5 hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: Graph/Tree/Blueprint + Node Inspector */}
      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_25.5rem]">
        {/* Left Main Area */}
        {viewMode === 'graph' && (
          <section
            aria-label="Interactive component hierarchy graph"
            className="relative flex flex-col overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--inset)]"
          >
            {/* Graph Canvas Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-head)] px-3 py-2">
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 rounded bg-[#e4bd85]" />
                  <span>Component hierarchy</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 border-t border-dashed border-[#7ed495]" />
                  <span>Module imports</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 border-t border-dotted border-[#7ec4cf]" />
                  <span>API route</span>
                </span>
                <span className="font-mono tabular-nums text-[var(--ink-soft)]">
                  {filteredNodes.length}/{ARCHITECTURE_NODES.length} files
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsolateSelected(v => !v)}
                  aria-pressed={isolateSelected}
                  className={`min-h-7 rounded border px-2 text-[11px] font-medium transition-colors ${
                    isolateSelected
                      ? 'border-[var(--gold)] bg-[rgba(228,189,133,0.12)] text-[var(--gold-bright)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  Isolate chain
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups(
                      allCollapsed ? new Set() : new Set(ARCHITECTURE_GROUPS.map(g => g.id)),
                    )
                  }
                  className="min-h-7 rounded border border-[var(--line)] bg-[var(--panel)] px-2 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {allCollapsed ? 'Expand folders' : 'Collapse folders'}
                </button>
                <div className="flex items-center rounded border border-[var(--line)] bg-[var(--panel)]">
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.max(0.38, Number((z - 0.1).toFixed(2))))}
                    aria-label="Zoom out"
                    title="Zoom out"
                    className="grid h-7 w-7 place-items-center text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <VisualsSvgIcon name="minus" className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.75rem] text-center font-mono text-[11px] tabular-nums text-[var(--ink-soft)]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.min(1.45, Number((z + 0.1).toFixed(2))))}
                    aria-label="Zoom in"
                    title="Zoom in"
                    className="grid h-7 w-7 place-items-center text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <VisualsSvgIcon name="plus" className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={fitGraphToViewport}
                  aria-label="Fit graph to view"
                  title="Fit entire hierarchy in viewport"
                  className="inline-flex min-h-7 items-center gap-1 rounded border border-[var(--line)] bg-[var(--panel)] px-2 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <VisualsSvgIcon name="fit" className="h-3.5 w-3.5" />
                  <span>Fit</span>
                </button>
              </div>
            </div>

            {/* Interactive Pan/Zoom Canvas */}
            {filteredNodes.length === 0 ? (
              <div className="flex min-h-[26rem] flex-col items-center justify-center gap-2 p-8 text-center">
                <VisualsSvgIcon name="search" className="h-7 w-7 text-[var(--gold)]" />
                <p className="text-sm font-semibold text-[var(--ink)]">No files match "{query}"</p>
                <p className="max-w-sm text-xs text-[var(--muted)]">
                  Try clearing the search input or switching back to All layers.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                  className="flint-action mt-2"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div
                ref={viewportRef}
                data-testid="visuals-graph-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
                className={`relative h-[400px] sm:h-[630px] w-full select-none overflow-hidden ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
                  backgroundSize: '22px 22px',
                  touchAction: 'none',
                }}
              >
                <div
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: '0 0',
                    width: `${layout.width}px`,
                    height: `${layout.height}px`,
                    position: 'relative',
                  }}
                >
                  {/* Hierarchy Level Column Headers */}
                  {layout.levelColumns.map(col => (
                    <div
                      key={col.level}
                      style={{
                        position: 'absolute',
                        left: `${col.x}px`,
                        top: '14px',
                        width: `${col.width}px`,
                      }}
                      className="pointer-events-none flex flex-col gap-0.5 border-b border-[var(--line)] pb-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono text-[11px] font-semibold"
                          style={{ color: LEVEL_META[col.level].accent }}
                        >
                          {LEVEL_META[col.level].short}
                        </span>
                        <span className="font-['Outfit'] text-xs font-semibold text-[var(--ink)]">
                          {col.title}
                        </span>
                      </div>
                      <span className="truncate text-[10px] text-[var(--muted)]">{col.subtitle}</span>
                    </div>
                  ))}

                  {/* SVG Edges Layer */}
                  <svg
                    width={layout.width}
                    height={layout.height}
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="arrow-hierarchy"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#e4bd85" />
                      </marker>
                      <marker
                        id="arrow-import"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#7ed495" />
                      </marker>
                      <marker
                        id="arrow-api"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#7ec4cf" />
                      </marker>
                    </defs>

                    {layout.edges.map(edge => {
                      const d = buildEdgePath(edge);
                      if (!d) return null;
                      const stroke =
                        edge.kind === 'hierarchy'
                          ? '#e4bd85'
                          : edge.kind === 'api'
                          ? '#7ec4cf'
                          : '#7ed495';
                      const marker =
                        edge.kind === 'hierarchy'
                          ? 'url(#arrow-hierarchy)'
                          : edge.kind === 'api'
                          ? 'url(#arrow-api)'
                          : 'url(#arrow-import)';
                      return (
                        <path
                          key={edge.id}
                          d={d}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={edge.highlighted ? 2.1 : 1.2}
                          strokeDasharray={
                            edge.kind === 'import' ? '5 4' : edge.kind === 'api' ? '2 3' : undefined
                          }
                          strokeOpacity={edge.highlighted ? 0.95 : edge.dimmed ? 0.08 : 0.34}
                          markerEnd={edge.highlighted ? marker : undefined}
                        />
                      );
                    })}
                  </svg>

                  {/* Folder Group Containers */}
                  {layout.groups.map(group => (
                    <div
                      key={group.id}
                      style={{
                        position: 'absolute',
                        left: `${group.x}px`,
                        top: `${group.y}px`,
                        width: `${group.width}px`,
                        height: `${group.height}px`,
                      }}
                      className="rounded-lg border border-[var(--line)] bg-[rgba(35,32,28,0.62)]"
                    >
                        <button
                          type="button"
                          onPointerDown={e => e.stopPropagation()}
                          onClick={() => toggleGroup(group.id)}
                          aria-expanded={!group.collapsed}
                          aria-label={`${group.collapsed ? 'Expand' : 'Collapse'} folder group ${group.label}`}
                          className="flex h-[30px] w-full items-center justify-between gap-2 rounded-t-lg border-b border-[var(--line)] bg-[rgba(27,24,21,0.88)] px-2.5 text-left transition-colors hover:bg-[var(--panel-elevated)]"
                        >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <VisualsSvgIcon name="folder" className="h-3.5 w-3.5 text-[var(--gold)]" />
                          <span className="truncate text-[11px] font-semibold text-[var(--ink-soft)]">
                            {group.label}
                          </span>
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[var(--muted)]">
                          {group.visibleNodeCount} {group.collapsed ? '+' : '−'}
                        </span>
                      </button>
                    </div>
                  ))}

                  {/* File / Component Nodes */}
                  {layout.nodes.map(node => {
                    const isSelected = selectedId === node.id;
                    const isHovered = hoveredId === node.id;
                    const isConnected = selectedConnections.nodeIds.has(node.id);
                    const isDimmed =
                      (isolateSelected || Boolean(hoveredId)) && !isConnected && !isSelected && !isHovered;
                    const counts = connectionCounts.get(node.id) ?? { inCount: 0, outCount: 0 };

                    return (
                      <button
                        key={node.id}
                        type="button"
                        data-testid={`graph-node-${node.id}`}
                        onPointerDown={e => e.stopPropagation()}
                        onMouseEnter={() => setHoveredId(node.id)}
                        onMouseLeave={() => setHoveredId(curr => (curr === node.id ? null : curr))}
                        onClick={() => setSelectedId(node.id)}
                        aria-label={`${node.label} (${node.path}, Level ${node.level})`}
                        aria-pressed={isSelected}
                        style={{
                          position: 'absolute',
                          left: `${node.x}px`,
                          top: `${node.y}px`,
                          width: `${node.width}px`,
                          height: `${node.height}px`,
                          opacity: isDimmed ? 0.3 : 1,
                        }}
                        className={`flex flex-col justify-between rounded-md border px-2.5 py-1.5 text-left transition-all ${
                          isSelected
                            ? 'border-[var(--gold)] bg-[#2d261d] shadow-[0_0_0_1px_rgba(228,189,133,0.45)]'
                            : isConnected && activeFocusId !== node.id
                            ? 'border-[rgba(126,212,149,0.5)] bg-[#202923]'
                            : 'border-[var(--line-strong)] bg-[var(--panel)] hover:border-[var(--line-hover)] hover:bg-[var(--panel-elevated)]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: kindDotColor(node.kind) }}
                            />
                            <span className="truncate font-mono text-[11.5px] font-semibold text-[var(--ink)]">
                              {node.label}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-[var(--muted)]">
                            {kindLabel(node.kind)}
                          </span>
                        </div>

                        <div className="flex w-full items-center justify-between gap-2 text-[10px] text-[var(--muted)]">
                          <span className="truncate font-mono">{node.folder}</span>
                          <span className="shrink-0 font-mono tabular-nums text-[var(--ink-soft)]">
                            ↑{counts.inCount} · ↓{counts.outCount}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Subtle Canvas Helper Hint */}
                <div className="pointer-events-none absolute bottom-2.5 left-3 rounded border border-[var(--line)] bg-[rgba(20,18,16,0.85)] px-2 py-1 text-[10px] text-[var(--muted)] backdrop-blur-sm">
                  Drag canvas to pan · Scroll to move · Click any node to inspect links
                </div>
              </div>
            )}
          </section>
        )}

        {/* Folder Tree View */}
        {viewMode === 'tree' && (
          <section
            aria-label="Project folder tree"
            className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--panel-head)] px-4 py-2.5">
              <span className="text-xs font-semibold text-[var(--ink)]">
                Exact Disk &amp; Component Folder Hierarchy
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--muted)]">
                {filteredNodes.length} matching files
              </span>
            </div>

            {filteredNodes.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--muted)]">
                No files match "{query}".
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {ARCHITECTURE_GROUPS.map(group => {
                  const nodes = group.nodeIds
                    .map(id => nodeLookup.get(id))
                    .filter((n): n is VisualNode => Boolean(n && visibleNodeIds.has(n.id)));
                  if (nodes.length === 0) return null;

                  return (
                    <div key={group.id} className="p-3.5">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <VisualsSvgIcon name="folder" className="h-4 w-4 text-[var(--gold)]" />
                          <span className="text-xs font-semibold text-[var(--ink)]">{group.label}</span>
                          <span className="font-mono text-[11px] text-[var(--muted)]">{group.path}</span>
                        </div>
                        <span
                          className="font-mono text-[11px] font-semibold"
                          style={{ color: LEVEL_META[group.level].accent }}
                        >
                          {LEVEL_META[group.level].short} · {LEVEL_META[group.level].title}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {nodes.map(node => {
                          const isSelected = selectedId === node.id;
                          const counts = connectionCounts.get(node.id) ?? { inCount: 0, outCount: 0 };
                          return (
                            <button
                              key={node.id}
                              type="button"
                              onClick={() => setSelectedId(node.id)}
                              aria-pressed={isSelected}
                              className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'border-[var(--gold)] bg-[#2d261d]'
                                  : 'border-[var(--line)] bg-[var(--inset)] hover:border-[var(--line-strong)] hover:bg-[var(--panel-elevated)]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: kindDotColor(node.kind) }}
                                  />
                                  <span className="truncate font-mono text-xs font-semibold text-[var(--ink)]">
                                    {node.label}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-[11px] text-[var(--muted)]">{node.path}</p>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--muted)]">
                                ↑{counts.inCount} · ↓{counts.outCount}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Step-by-Step Build Order View */}
        {viewMode === 'blueprint' && (
          <section
            aria-label="Hand-replication build order"
            className="overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)]"
          >
            <div className="border-b border-[var(--line)] bg-[var(--panel-head)] px-4 py-2.5">
              <h2 className="text-xs font-semibold text-[var(--ink)]">
                Recommended Bottom-Up Build Order (Replicate by Hand)
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                Follow steps 01 through 06 on your own machine so every import exists before the files that consume it.
              </p>
            </div>
            <div className="divide-y divide-[var(--line)]">
              {REPLICATION_STEPS.map(item => (
                <div key={item.step} className="p-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--gold)]">{item.step}.</span>
                    <h3 className="font-['Outfit'] text-sm font-semibold text-[var(--ink)]">{item.title}</h3>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{item.note}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {item.files.map(filePath => {
                      const matched = ARCHITECTURE_NODES.find(
                        n => n.path === filePath || n.folder === filePath || `${n.folder}*` === filePath,
                      );
                      return matched ? (
                        <button
                          key={filePath}
                          type="button"
                          onClick={() => {
                            setSelectedId(matched.id);
                          }}
                          className="rounded border border-[var(--line-strong)] bg-[var(--inset)] px-2 py-1 font-mono text-[11px] text-[var(--ink-soft)] transition-colors hover:border-[var(--gold)] hover:text-[var(--ink)]"
                        >
                          {filePath}
                        </button>
                      ) : (
                        <span
                          key={filePath}
                          className="rounded border border-[var(--line)] bg-[var(--inset)] px-2 py-1 font-mono text-[11px] text-[var(--muted)]"
                        >
                          {filePath}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Right Node Inspector Panel */}
        <aside
          aria-label="Selected node details"
          data-testid="visuals-inspector"
          className="block space-y-3.5 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-4 lg:sticky lg:top-3 lg:max-h-[674px] lg:overflow-y-auto"
        >
          <div className="border-b border-[var(--line)] pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono">
                  <span
                    className="whitespace-nowrap font-semibold"
                    style={{ color: LEVEL_META[selectedNode.level].accent }}
                  >
                    {LEVEL_META[selectedNode.level].short} · {LEVEL_META[selectedNode.level].title}
                  </span>
                  <span aria-hidden="true" className="text-[var(--muted)]">·</span>
                  <span className="whitespace-nowrap text-[var(--muted)]">{kindLabel(selectedNode.kind)}</span>
                </div>
                <h2 className="mt-1 truncate font-['Outfit'] text-base font-bold text-[var(--ink)]">
                  {selectedNode.label}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => copyPath(selectedNode.path)}
                aria-label={`Copy path ${selectedNode.path}`}
                title="Copy relative file path"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded border border-[var(--line-strong)] bg-[var(--inset)] px-2 text-[11px] font-medium text-[var(--ink-soft)] hover:border-[var(--line-hover)] hover:text-[var(--ink)]"
              >
                <VisualsSvgIcon
                  name={copiedPath === selectedNode.path ? 'check' : 'copy'}
                  className={`h-3.5 w-3.5 ${copiedPath === selectedNode.path ? 'text-[var(--green)]' : ''}`}
                />
                <span>{copiedPath === selectedNode.path ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="mt-1 break-all font-mono text-[11px] leading-4 text-[var(--gold)]">
              {selectedNode.path}
            </p>
          </div>

          <NodeVisualPreview node={selectedNode} />

          <div>
            <h3 className="text-[11px] font-semibold text-[var(--ink-soft)]">Where you see it</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink)]">{selectedNode.whereSeen}</p>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{selectedNode.summary}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold text-[var(--ink-soft)]">What&apos;s inside</h3>
            <ol className="mt-1.5 space-y-1.5">
              {selectedNode.uiParts.map((part, idx) => (
                <li key={part} className="flex items-start gap-2 text-xs leading-4.5 text-[var(--ink-soft)]">
                  <span className="mt-0.5 shrink-0 font-mono text-[10px] tabular-nums text-[var(--gold)]">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{part}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold text-[var(--ink-soft)]">Inputs &amp; state</h3>
            <ul className="mt-1 space-y-1">
              {selectedNode.propsAndState.map(line => (
                <li key={line} className="text-xs leading-4.5 text-[var(--muted)]">
                  • {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5">
            <h3 className="text-[11px] font-semibold text-[var(--gold-bright)]">How to replicate</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{selectedNode.replicationTip}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold text-[var(--ink-soft)]">Key exports &amp; contracts</h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedNode.exportsList.map(exp => (
                <code
                  key={exp}
                  className="rounded border border-[var(--line)] bg-[var(--inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-soft)]"
                >
                  {exp}
                </code>
              ))}
            </div>
          </div>

          {/* Upstream: Used / Imported By */}
          <div className="border-t border-[var(--line)] pt-3">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)]">
              <VisualsSvgIcon name="arrowLeft" className="h-3.5 w-3.5 text-[var(--gold)]" />
              <span>Parent / Used by ({selectedConnections.upstreamIds.length})</span>
            </h3>
            {selectedConnections.upstreamIds.length === 0 ? (
              <p className="mt-1 text-[11px] text-[var(--muted)]">Root entry — nothing above it.</p>
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedConnections.upstreamIds.map(upId => {
                  const target = nodeLookup.get(upId);
                  if (!target) return null;
                  return (
                    <button
                      key={upId}
                      type="button"
                      onClick={() => focusNode(upId)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--line-strong)] bg-[var(--inset)] px-2 py-1 font-mono text-[11px] text-[var(--gold-bright)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--panel-elevated)]"
                    >
                      <span>{target.label}</span>
                      <span className="text-[10px] text-[var(--muted)]">
                        {LEVEL_META[target.level].short}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Downstream: Children / Imports */}
          <div className="border-t border-[var(--line)] pt-3">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)]">
              <VisualsSvgIcon name="arrowRight" className="h-3.5 w-3.5 text-[var(--green)]" />
              <span>Renders / Imports ({selectedConnections.downstreamIds.length})</span>
            </h3>
            {selectedConnections.downstreamIds.length === 0 ? (
              <p className="mt-1 text-[11px] text-[var(--muted)]">Leaf node — no outgoing project imports.</p>
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedConnections.downstreamIds.map(downId => {
                  const target = nodeLookup.get(downId);
                  if (!target) return null;
                  return (
                    <button
                      key={downId}
                      type="button"
                      onClick={() => focusNode(downId)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--line-strong)] bg-[var(--inset)] px-2 py-1 font-mono text-[11px] text-[var(--green)] transition-colors hover:border-[var(--green)] hover:bg-[var(--panel-elevated)]"
                    >
                      <span>{target.label}</span>
                      <span className="text-[10px] text-[var(--muted)]">
                        {LEVEL_META[target.level].short}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Visuals;
