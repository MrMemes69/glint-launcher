import type { IconName } from '../Launcher/Shared/Icon';
import type { SettingGroup } from '../types/launcher';

export const preferenceDefaults: Record<string, string | boolean> = {
  startPage: 'Play',
  closeBehavior: 'Keep open',
  updates: 'Stable releases',
  snapshots: false,
  resolution: '1280 × 720',
  fullscreen: false,
  javaMode: 'Automatic by Minecraft version',
  javaPath: '',
  jvm: '',
  downloads: '4',
  bandwidth: 'Unlimited',
  verify: true,
  instancesPath: '',
  backupsPath: '',
  backup: true,
  backupCount: '5',
  console: 'On crash',
  timestamps: true,
  logLevel: 'Info',
  reducedMotion: false,
  discord: false,
  fps: 'Unlimited',
  launchArgs: '',
};

export const settingsIcons: Record<string, IconName> = {
  General: 'sliders',
  'Java & memory': 'cpu',
  Game: 'monitor',
  Downloads: 'download',
  'Files & backups': 'shield',
  Diagnostics: 'terminal',
  Accounts: 'user',
};

export const settingGroups: Record<string, SettingGroup> = {
  General: {
    title: 'Launcher behavior',
    description: 'Startup, update channels, and interface motion preferences.',
    controls: [
      { key: 'startPage', label: 'When Glint opens', help: 'Choose the default landing view on launch.', options: ['Play', 'Instances', 'Modpacks', 'Activity'] },
      { key: 'closeBehavior', label: 'After the game starts', help: 'Choose what happens to the launcher window when Minecraft opens.', options: ['Keep open', 'Minimize launcher', 'Hide until game closes'] },
      { key: 'updates', label: 'Updates to receive', help: 'Switch between stable builds or beta releases.', options: ['Stable releases', 'Beta releases'] },
      { key: 'snapshots', label: 'Show Minecraft snapshots', help: 'Include development snapshots in version pickers.', toggle: true },
      { key: 'reducedMotion', label: 'Reduce interface motion', help: 'Disable transitions across views and cards.', toggle: true },
    ],
  },
  'Java & memory': {
    title: 'Runtime & memory',
    description: 'Set your global Java and heap defaults. Individual instances can override these.',
    controls: [
      { key: 'javaMode', label: 'Java selection', help: 'Let Glint pick a compatible runtime per Minecraft version or point to a custom binary.', options: ['Automatic by Minecraft version', 'Custom executable'] },
      { key: 'javaPath', label: 'Path to Java executable', help: 'Used when Custom executable is selected.', placeholder: '/path/to/java/bin/java' },
      { key: 'jvm', label: 'Extra JVM flags', help: 'Advanced tuning flags. Use the memory dial above instead of adding -Xmx.', placeholder: '-XX:+UseG1GC' },
    ],
  },
  Game: {
    title: 'Window & launch options',
    description: 'Default display dimensions and game arguments for new and inherited instances.',
    controls: [
      { key: 'resolution', label: 'Window resolution', help: 'Initial game window size on startup.', options: ['Auto', '1280 × 720', '1600 × 900', '1920 × 1080', '2560 × 1440'] },
      { key: 'fullscreen', label: 'Start fullscreen', help: 'Launch directly into fullscreen mode.', toggle: true },
      { key: 'fps', label: 'Frame rate limit', help: 'Preferred maximum FPS cap.', options: ['Unlimited', '60', '120', '144', '165', '240'] },
      { key: 'launchArgs', label: 'Extra launch options', help: 'Additional arguments passed to the client.', placeholder: 'Optional game arguments' },
      { key: 'discord', label: 'Discord Rich Presence', help: 'Display your active instance and modpack on Discord.', toggle: true },
    ],
  },
  Downloads: {
    title: 'Transfers & verification',
    description: 'Control concurrent downloads, bandwidth ceilings, and checksum verification.',
    controls: [
      { key: 'downloads', label: 'Concurrent downloads', help: 'Lower this if your network drops packets under load.', options: ['1', '2', '4', '8'] },
      { key: 'bandwidth', label: 'Download speed limit', help: 'Cap transfer throughput during pack installs.', options: ['Unlimited', '1 MB/s', '5 MB/s', '10 MB/s', '25 MB/s'] },
      { key: 'verify', label: 'Verify file hashes', help: 'Check downloaded archives and libraries against provider SHA checksums.', toggle: true },
    ],
  },
  'Files & backups': {
    title: 'Storage & world backups',
    description: 'Configure where Glint stores instance directories and world archives.',
    controls: [
      { key: 'instancesPath', label: 'Instances directory', help: 'Leave blank to use the default Glint data folder.', placeholder: 'Default instance folder' },
      { key: 'backupsPath', label: 'Backups directory', help: 'Dedicated drive or folder for automated world backups.', placeholder: 'Default backup folder' },
      { key: 'backup', label: 'Back up before changing versions', help: 'Automatically archive saves before upgrading or downgrading an instance.', toggle: true },
      { key: 'backupCount', label: 'Backups to retain', help: 'Maximum automatic snapshots kept per instance.', options: ['3', '5', '10', '20'] },
    ],
  },
  Diagnostics: {
    title: 'Logs & portability',
    description: 'Configure console behavior or export your launcher setup.',
    controls: [
      { key: 'console', label: 'Show game console', help: 'When to open the live stdout/stderr log window.', options: ['On crash', 'Always', 'Never'] },
      { key: 'timestamps', label: 'Show log timestamps', help: 'Prefix each output line with its local timestamp.', toggle: true },
      { key: 'logLevel', label: 'Log verbosity', help: 'Debug logging captures extra system and loader diagnostics.', options: ['Info', 'Warning', 'Debug'] },
    ],
  },
};
