export const instanceIcons = [
  { id: 'grass', name: 'Overworld', category: 'Blocks', hint: 'Classic survival' },
  { id: 'craft', name: 'Workbench', category: 'Blocks', hint: 'Build & create' },
  { id: 'diamond', name: 'Diamond', category: 'Minerals', hint: 'Modded & light' },
  { id: 'stone', name: 'Amethyst', category: 'Minerals', hint: 'Arcane & magic' },
  { id: 'redstone', name: 'Redstone', category: 'Minerals', hint: 'Technical & automation' },
  { id: 'ender', name: 'Ender Eye', category: 'Minerals', hint: 'Exploration & end' },
  { id: 'pickaxe', name: 'Pickaxe', category: 'Gear', hint: 'Mining & progression' },
  { id: 'potion', name: 'Elixir', category: 'Gear', hint: 'Alchemy & RPG' },
] as const;

export function InstanceEmblem({ kind = 'grass', className = 'h-10 w-10' }: { kind?: string; className?: string }) {
  const normalized = instanceIcons.some(item => item.id === kind) ? kind : 'grass';

  return (
    <svg viewBox="0 0 24 24" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      {normalized === 'grass' && (
        <>
          <path fill="#a47e50" d="M3 7.5 12 12.5v9L3 16.5Z" />
          <path fill="#6d4f30" d="M12 12.5 21 7.5v9L12 21.5Z" />
          <path fill="#7ed495" d="M12 2.5 21 7.5 12 12.5 3 7.5Z" />
          <path fill="#a5ebb8" d="M12 2.5 16.5 5 7.5 10 3 7.5Z" />
          <path fill="#58b370" d="M3 7.5 12 12.5v3.2l-2.4-1.3V13l-2.4-1.3v1.6l-2.2-1.2v-1.2L3 9.8Z" />
          <path fill="#3f8b53" d="M12 12.5 21 7.5v2.4l-2 1.1v1.3l-2.4 1.3V12l-2.2 1.2v1.6L12 15.7Z" />
        </>
      )}

      {normalized === 'craft' && (
        <>
          <path fill="#b88c57" d="M3 7.5 12 12.5v9L3 16.5Z" />
          <path fill="#7c5a35" d="M12 12.5 21 7.5v9L12 21.5Z" />
          <path fill="#e4bd85" d="M12 2.5 21 7.5 12 12.5 3 7.5Z" />
          <path fill="#966c3e" d="M12 4.3 15.1 6 12 7.7 8.9 6ZM8.1 6.4 11.2 8.1 8.1 9.8 5 8.1ZM15.9 6.4 19 8.1 15.9 9.8 12.8 8.1ZM12 8.5 15.1 10.2 12 11.9 8.9 10.2Z" />
          <path fill="#523920" d="M5.2 11.5 9.8 14v4.4L5.2 15.9ZM14.2 14l4.6-2.5v4.4l-4.6 2.5Z" />
          <path fill="#cfa46c" d="M6.4 12.8 8.6 14v2.3l-2.2-1.2Z" />
          <path fill="#9c7244" d="M15.4 14.1 17.6 12.9v2.3l-2.2 1.2Z" />
        </>
      )}

      {normalized === 'diamond' && (
        <>
          <path fill="#78e1d9" d="M7.5 3.5 9.5 9.5H2Z" />
          <path fill="#cbfbf4" d="M7.5 3.5h9l-2 6h-5Z" />
          <path fill="#55c6be" d="M16.5 3.5 22 9.5h-7.5Z" />
          <path fill="#2a8482" d="M2 9.5h7.5L12 21.5Z" />
          <path fill="#4dc0b8" d="M9.5 9.5h5L12 21.5Z" />
          <path fill="#1f6362" d="M14.5 9.5H22L12 21.5Z" />
        </>
      )}

      {normalized === 'stone' && (
        <>
          <path fill="#383042" d="M3.5 17 12 22l8.5-5-4.3-2.5H7.8Z" />
          <path fill="#b88ef2" d="M5 7 9.4 13.5 8.2 18.8 3.8 16.8Z" />
          <path fill="#7c52bd" d="M5 7 8.2 18.8 9.4 13.5Z" />
          <path fill="#9064d1" d="M19 8.5 14.6 13.8 15.8 18.8 20.2 16.8Z" />
          <path fill="#5e3a99" d="M19 8.5 15.8 18.8 20.2 16.8Z" />
          <path fill="#d8bffc" d="M12 2 8 15.8 12 19.8Z" />
          <path fill="#9c6ee0" d="M12 2 16 15.8 12 19.8Z" />
          <path fill="#f2e6ff" d="M12 2 10.3 7.8 12 9.4 13.7 7.8Z" />
        </>
      )}

      {normalized === 'redstone' && (
        <>
          <path fill="#e4bd85" d="M6.2 17.8 12 15.5l5.8 2.3L12 21.5Z" />
          <path fill="#a47e50" d="M12 15.5 17.8 17.8 12 21.5Z" />
          <path fill="#e66760" d="M4.2 11.2 7.6 8.2 8.8 16.4 5 17.4Z" />
          <path fill="#99292b" d="M19.8 11.2 16.4 8.2 15.2 16.4 19 17.4Z" />
          <path fill="#f5918a" d="M12 2.2 7.2 10.4 12 10.4Z" />
          <path fill="#df514c" d="M12 2.2 16.8 10.4 12 10.4Z" />
          <path fill="#c23634" d="M7.2 10.4 12 18.2V10.4Z" />
          <path fill="#862123" d="M16.8 10.4 12 18.2V10.4Z" />
        </>
      )}

      {normalized === 'ender' && (
        <>
          <path fill="#67c7af" d="M8.5 3h3.5v9H3V8.5Z" />
          <path fill="#389580" d="M12 3h3.5L21 8.5V12h-9Z" />
          <path fill="#226859" d="M3 12h9v9H8.5L3 15.5Z" />
          <path fill="#14443a" d="M12 12h9v3.5L15.5 21H12Z" />
          <path fill="#a3f2d8" d="M12 5.6 6.2 12 12 18.4Z" />
          <path fill="#48ad95" d="M12 5.6 17.8 12 12 18.4Z" />
          <path fill="#101b19" d="M12 7.6 13.9 12 12 16.4 10.1 12Z" />
          <path fill="#e4bd85" d="M10.4 8.8 12 7.6v2.6Z" />
        </>
      )}

      {normalized === 'pickaxe' && (
        <>
          <path fill="#e4bd85" d="M3.2 19 13.8 8.4l1.2 1.2L4.4 20.2Z" />
          <path fill="#a47e50" d="M4.4 20.2 15 9.6l1.2 1.2L5.6 21.4Z" />
          <path fill="#6e4e2e" d="M2.6 19.6 4.8 21.8 6 20.6 3.8 18.4Z" />
          <path fill="#bff9f0" d="M6.8 3.6 14.4 4.8 13.6 7.8 8.8 6.8Z" />
          <path fill="#d8fcf7" d="M14.4 4.8 18.8 5.6 19.2 9.8 13.6 7.8Z" />
          <path fill="#4ec2ba" d="M19.2 9.8 20.4 17.2 17.2 15 16.2 8.8Z" />
          <path fill="#2b7d7b" d="M8.8 6.8 13.6 7.8 16.2 8.8 17.2 15 15.4 11.4 12.6 8.6Z" />
          <path fill="#e4bd85" d="M12.6 7.4 16.6 7.4 16.6 11.4 12.6 11.4Z" />
          <path fill="#a47e50" d="M16.6 7.4 16.6 11.4 12.6 11.4Z" />
        </>
      )}

      {normalized === 'potion' && (
        <>
          <path fill="#e4bd85" d="M9.4 2.5H12v2.7h-2Z" />
          <path fill="#a47e50" d="M12 2.5h2.6l-.6 2.7H12Z" />
          <path fill="#45544d" d="M8.4 5.2H12v16.3H7.8L4 17.8v-6.1l4.4-4.2Z" />
          <path fill="#28322e" d="M12 5.2h3.6v2.3l4.4 4.2v6.1l-3.8 3.7H12Z" />
          <path fill="#e4b8fc" d="M12 11.4 18.4 13 12 14.6 5.6 13Z" />
          <path fill="#b16ce6" d="M5.6 13 12 14.6v5.5H8.6L5.6 17.3Z" />
          <path fill="#7537ad" d="M18.4 13 12 14.6v5.5h3.4l3-2.8Z" />
          <path fill="#8aa69b" d="M9.6 6.2h1.6v4.1l-1.6.9Z" />
        </>
      )}
    </svg>
  );
}
