import type { CurseForgeFilters, CurseForgePack } from '../services/curseforge';
import type { Modpack, PackFilters } from '../services/modrinth';

export type LauncherPageId = 'Play' | 'Instances' | 'Modpacks' | 'Activity' | 'Settings' | 'Visuals';

export type ContentEntryType = 'mod' | 'resource' | 'shader' | 'world';

export interface ContentEntry {
  id: string;
  name: string;
  type: ContentEntryType;
  size: number;
  enabled: boolean;
}

export interface Instance {
  id: string;
  name: string;
  version: string;
  loader: string;
  mods: number;
  kind: string;
  backdrop?: string;
  last: string;
  group: string;
  notes?: string;
  tags?: string;
  loaderVersion?: string;
  memory?: number;
  javaPath?: string;
  jvm?: string;
  resolution?: string;
  fullscreen?: boolean;
  server?: string;
  backup?: boolean;
  console?: string;
  contents?: ContentEntry[];
  advanced?: Record<string, string | boolean>;
}

export type ActivityIcon = 'download' | 'plus' | 'edit' | 'copy' | 'play' | 'trash';

export interface ActivityLog {
  id: string;
  name: string;
  detail: string;
  time: string;
  icon: ActivityIcon;
}

export interface NewsArticle {
  id: string;
  category: string;
  label: string;
  date: string;
  title: string;
  summary: string;
  paragraphs: string[];
  kind: string;
  link: string;
}

export type ModpackSelection =
  | { source: 'modrinth'; pack: Modpack; filters: Pick<PackFilters, 'loader' | 'version'> }
  | { source: 'curseforge'; pack: CurseForgePack; filters: Pick<CurseForgeFilters, 'loader' | 'version'> };

export interface CreateModpackInstancePayload {
  name: string;
  version: string;
  loader: string;
  notes: string;
  kind: string;
}

export interface PreferenceControl {
  key: string;
  label: string;
  help: string;
  options?: string[];
  placeholder?: string;
  toggle?: boolean;
}

export interface SettingGroup {
  title: string;
  description: string;
  controls: PreferenceControl[];
}
