interface ToggleProps {
  label: string;
  value: boolean;
  change: (value: boolean) => void;
  id?: string;
}

export function Toggle({ label, value, change, id }: ToggleProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={() => change(!value)}
      className="group flex min-h-10 w-10 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 rounded-full border transition-colors duration-150 motion-reduce:transition-none ${
          value
            ? 'border-[var(--green-border)] bg-[var(--green)] group-hover:bg-[#90ea9a]'
            : 'border-[var(--line-strong)] bg-[var(--inset)] group-hover:border-white/30'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-3.5 w-3.5 rounded-full shadow-sm transition-[transform,background-color] duration-150 motion-reduce:transition-none ${
            value ? 'translate-x-4 bg-[#0b1c0e]' : 'translate-x-0 bg-[#939da8]'
          }`}
        />
      </span>
    </button>
  );
}
