import { useEffect, useRef, useState } from 'react';
import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem } from '../Shared/InstanceEmblem';

interface InstancePickerProps {
  instances: Instance[];
  selected: Instance;
  onChange: (id: string) => void;
  onManage: () => void;
}

export function InstancePicker({ instances, selected, onChange, onManage }: InstancePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const matches = instances.filter(item =>
    `${item.name} ${item.version} ${item.loader}`.toLowerCase().includes(query.toLowerCase()),
  );

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function choose(item: Instance) {
    onChange(item.id);
    close(true);
  }

  function show() {
    setQuery('');
    setActiveIndex(Math.max(0, instances.findIndex(item => item.id === selected.id)));
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    searchInputRef.current?.focus();

    function handleOutsidePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [open]);

  useEffect(() => {
    if (open) {
      rootRef.current?.querySelector(`#instance-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          close(true);
        }
      }}
    >
      <button
        ref={triggerRef}
        id="launch-instance"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? 'instance-picker' : undefined}
        aria-describedby="launch-instance-details"
        onClick={() => (open ? close() : show())}
        onKeyDown={event => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            show();
          }
        }}
        className={`flex min-h-10 w-full items-center gap-3 rounded-md border py-1.5 pr-2.5 pl-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
          open
            ? 'border-[var(--line-hover)] bg-[var(--panel-elevated)]'
            : 'border-[var(--line-strong)] bg-[var(--inset)] hover:border-[var(--line-hover)] hover:bg-[var(--panel)]'
        }`}
      >
        <span className="min-w-0 flex-1 truncate">{selected.name}</span>
        <span className="border-l border-[var(--line)] pl-2.5 text-[var(--gold)]">
          <Icon name="chevron" className={`h-4 w-4 ${open ? '-rotate-90' : 'rotate-90'}`} />
        </span>
      </button>

      {open && (
        <div
          id="instance-picker"
          role="dialog"
          aria-label="Choose a launch instance"
          className="absolute bottom-full left-0 z-30 mb-3 w-[min(420px,calc(100vw-40px))] overflow-hidden rounded-lg border border-[var(--line-strong)] bg-[var(--modal)] shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--chrome-sub)] px-4 py-2.5">
            <h2 className="text-sm font-semibold text-[var(--ink)]">Choose your instance</h2>
            <span className="font-mono text-xs tabular-nums text-[var(--muted)]">{instances.length} instances</span>
          </div>

          <div className="mx-3 my-2.5 flex items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-3 text-[var(--muted)] focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[rgba(228,189,133,0.28)]">
            <Icon name="search" className="h-4 w-4" />
            <input
              ref={searchInputRef}
              role="combobox"
              aria-label="Search instances by name, version, or loader"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls="launch-instance-options"
              aria-activedescendant={matches[activeIndex] ? `instance-option-${activeIndex}` : undefined}
              value={query}
              onChange={event => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              placeholder="Name, version, or loader…"
              className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
              onKeyDown={event => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActiveIndex(n => Math.max(0, Math.min(n + 1, matches.length - 1)));
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveIndex(n => Math.max(n - 1, 0));
                }
                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (matches[activeIndex]) choose(matches[activeIndex]);
                }
              }}
            />
          </div>

          <div
            id="launch-instance-options"
            role="listbox"
            aria-label="Available launch instances"
            className="max-h-[min(340px,38dvh)] space-y-1 overflow-y-auto border-y border-[var(--line)] p-2"
          >
            {matches.map((item, index) => (
              <div
                key={item.id}
                id={`instance-option-${index}`}
                role="option"
                aria-selected={item.id === selected.id}
                onMouseDown={event => event.preventDefault()}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => choose(item)}
                className={`flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-md border px-2.5 py-1.5 ${
                  activeIndex === index
                    ? 'border-[var(--line-strong)] bg-[var(--panel-elevated)]'
                    : 'border-transparent hover:bg-white/5'
                }`}
              >
                <span className="rounded-md border border-[var(--line)] bg-[var(--inset)] p-1">
                  <InstanceEmblem kind={item.kind} className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[var(--ink)]">{item.name}</span>
                  <span className="mt-0.5 block font-mono text-xs tabular-nums text-[var(--muted)]">
                    {item.version} · {item.loader}
                    {item.mods > 0 ? ` · ${item.mods} mods` : ''}
                  </span>
                </span>
                {item.id === selected.id && (
                  <span className="flex flex-col items-center gap-0.5 text-[var(--green)]">
                    <Icon name="check" className="h-4 w-4" />
                    <span className="text-[11px] font-medium">Selected</span>
                  </span>
                )}
              </div>
            ))}

            {!matches.length && (
              <p role="status" className="px-4 py-8 text-center text-sm text-[var(--muted)]">
                No matching instances. Try a different name or version.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end bg-[var(--chrome-sub)] px-3 py-2">
            <button
              onClick={() => {
                close();
                onManage();
              }}
              className="flint-action text-xs text-[var(--gold)]"
            >
              Manage instances
              <Icon name="chevron" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
