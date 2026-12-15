import type { Instance, LauncherPageId, NewsArticle } from '../types/launcher';
import type { IconName } from '../Launcher/Shared/Icon';

export const launcherPages: readonly { id: LauncherPageId; title: string; icon: IconName }[] = [
  { id: 'Play', title: 'Home', icon: 'home' },
  { id: 'Instances', title: 'Instances', icon: 'grid' },
  { id: 'Modpacks', title: 'Modpacks', icon: 'box' },
  { id: 'Activity', title: 'Activity', icon: 'clock' },
  { id: 'Settings', title: 'Settings', icon: 'settings' },
];

export const contentCategories = [
  { type: 'mod', label: 'Mods', extension: '.jar', directory: 'mods' },
  { type: 'resource', label: 'Resource packs', extension: '.zip', directory: 'resourcepacks' },
  { type: 'shader', label: 'Shader packs', extension: '.zip', directory: 'shaderpacks' },
  { type: 'world', label: 'Worlds', extension: '.zip', directory: 'saves' },
] as const;

export const defaultInstances: Instance[] = [
  { id: 'vanilla', name: 'Just Minecraft', version: '1.21.4', loader: 'Vanilla', mods: 0, kind: 'grass', last: '2 hours ago', group: 'Vanilla' },
  { id: 'fabric', name: 'A little more Minecraft', version: '1.21.4', loader: 'Fabric', mods: 42, kind: 'diamond', last: 'Yesterday', group: 'Modded' },
  { id: 'create', name: 'Create & chill', version: '1.20.1', loader: 'Forge', mods: 128, kind: 'craft', last: '3 days ago', group: 'Modded' },
  { id: 'old', name: 'The good old days', version: '1.8.9', loader: 'Vanilla', mods: 0, kind: 'stone', last: 'Last week', group: 'Vanilla' },
];

export const newsUpdates: NewsArticle[] = [
  {
    id: 'garden',
    category: 'Minecraft',
    label: 'JAVA 1.21.4',
    date: 'Dec 3, 2024',
    title: 'A quiet forest. An unexpected visitor.',
    summary: 'Meet the Pale Garden, discover pale oak, and keep an eye on the Creaking.',
    paragraphs: [
      'The Garden Awakens introduced the Pale Garden biome, pale oak wood, hanging moss, and the Creaking in Java Edition 1.21.4.',
      'The Creaking is tied to a Creaking Heart hidden among the trees. Explore carefully after dark—and keep your eyes open.',
      'Already have a world you love? Back it up before moving to another Minecraft version. Modded instances also need compatible loader and mod versions.',
    ],
    kind: 'grass',
    link: 'https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4',
  },
  {
    id: 'flint',
    category: 'Launcher',
    label: 'GLINT 0.2.0',
    date: 'Desktop release',
    title: 'Your instances, a little more at home.',
    summary: 'Quick switching, one-click duplication, and memory settings that stay put.',
    paragraphs: [
      'Glint keeps your instance configurations, activity log, and memory preferences saved on this device.',
      'Switch active launch targets from Home or manage everything in the Instances library with grid and list layouts.',
      'Browse and add modpacks directly from Modrinth or CurseForge into your local library.',
    ],
    kind: 'craft',
    link: '',
  },
  {
    id: 'memory',
    category: 'Guides',
    label: 'QUICK GUIDE',
    date: '3 min read',
    title: 'More RAM isn’t always better.',
    summary: 'Find a comfortable starting point for vanilla and modded Minecraft.',
    paragraphs: [
      'For vanilla Minecraft, 4 GB is a reasonable starting point. Larger modpacks often benefit from 6–8 GB, but follow the modpack author’s recommendation.',
      'Leave memory available for your operating system and other apps. Allocating all of your RAM to Java can make the whole machine slower.',
      'Open Settings → Java & memory to adjust your global memory allocation, or override it per instance.',
    ],
    kind: 'diamond',
    link: '',
  },
];
