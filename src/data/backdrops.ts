export interface BackdropOption {
  id: string;
  name: string;
  src: string;
  gradient: string;
  label: string;
}

export const backdropGallery: BackdropOption[] = [
  {
    id: 'block-world',
    name: 'Sunset River',
    src: '/images/block-world.jpg',
    gradient: 'from-[#283929] via-[#1b221a] to-[#151311]',
    label: 'Minecraft forest and mountain river valley at sunset',
  },
  {
    id: 'overworld-valley',
    name: 'Taiga Lake',
    src: '/images/backgrounds/overworld-valley.jpg',
    gradient: 'from-[#2e3525] via-[#1d2018] to-[#151311]',
    label: 'Minecraft pine forest reflecting on a sunlit lake',
  },
  {
    id: 'village-homestead',
    name: 'Village Homestead',
    src: '/images/backgrounds/village-homestead.jpg',
    gradient: 'from-[#3d2e1e] via-[#231b14] to-[#151311]',
    label: 'Oak and cobblestone Minecraft village cottage under bright skies',
  },
  {
    id: 'deepslate-cavern',
    name: 'Deepslate Cavern',
    src: '/images/backgrounds/deepslate-cavern.jpg',
    gradient: 'from-[#183036] via-[#131e22] to-[#111213]',
    label: 'Luminous deep Minecraft cavern dotted with glowing cyan ore',
  },
  {
    id: 'moonlit-ruins',
    name: 'Moonlit Ruins',
    src: '/images/backgrounds/moonlit-ruins.jpg',
    gradient: 'from-[#202d45] via-[#171d29] to-[#131316]',
    label: 'Mossy Minecraft stone arch beneath a starry crescent moon',
  },
  {
    id: 'crimson-nether',
    name: 'Crimson Nether',
    src: '/images/backgrounds/crimson-nether.jpg',
    gradient: 'from-[#471d1a] via-[#281412] to-[#151110]',
    label: 'Minecraft crimson forest overlooking a glowing lava sea',
  },
  {
    id: 'end-islands',
    name: 'End Islands',
    src: '/images/backgrounds/end-islands.jpg',
    gradient: 'from-[#292735] via-[#1c1a22] to-[#131215]',
    label: 'Floating Minecraft End islands above cosmic clouds',
  },
  {
    id: 'alpine-peaks',
    name: 'Alpine Peaks',
    src: '/images/backgrounds/alpine-peaks.jpg',
    gradient: 'from-[#383128] via-[#221e19] to-[#151311]',
    label: 'Snow-capped Minecraft mountain range with birch lake reflection',
  },
  {
    id: 'cherry-ridge',
    name: 'Cherry Ridge',
    src: '/images/backgrounds/cherry-ridge.jpg',
    gradient: 'from-[#3d2633] via-[#241920] to-[#151311]',
    label: 'Cherry blossom Minecraft mountain ridge at golden dusk',
  },
  {
    id: 'pale-garden',
    name: 'Pale Garden',
    src: '/images/backgrounds/pale-garden.jpg',
    gradient: 'from-[#252b36] via-[#181c22] to-[#131315]',
    label: 'Misty Minecraft Pale Garden biome with glowing Creaking eyes',
  },
  {
    id: 'aurora-grove',
    name: 'Aurora Grove',
    src: '/images/backgrounds/aurora-grove.jpg',
    gradient: 'from-[#1b3629] via-[#14221b] to-[#121413]',
    label: 'Emerald aurora borealis shining above a Minecraft oak silhouette',
  },
  {
    id: 'plains-river',
    name: 'Plains River',
    src: '/images/backgrounds/plains-river.jpg',
    gradient: 'from-[#273828] via-[#1c231b] to-[#151311]',
    label: 'Flower-dotted Minecraft plains beside a clear river',
  },
];

const defaultKindBackdrops: Record<string, string> = {
  grass: 'overworld-valley',
  craft: 'village-homestead',
  diamond: 'deepslate-cavern',
  stone: 'moonlit-ruins',
  redstone: 'crimson-nether',
  ender: 'end-islands',
  pickaxe: 'alpine-peaks',
  potion: 'cherry-ridge',
};

export function isValidBackdropId(id: unknown): id is string {
  return typeof id === 'string' && backdropGallery.some(item => item.id === id);
}

export function defaultBackdropForKind(kind: string): BackdropOption {
  const mappedId = defaultKindBackdrops[kind] ?? 'overworld-valley';
  return backdropGallery.find(item => item.id === mappedId) ?? backdropGallery[0];
}

export function resolveInstanceBackdrop(kind: string, backdropId?: string): BackdropOption {
  if (isValidBackdropId(backdropId)) {
    const exact = backdropGallery.find(item => item.id === backdropId);
    if (exact) return exact;
  }
  return defaultBackdropForKind(kind);
}
