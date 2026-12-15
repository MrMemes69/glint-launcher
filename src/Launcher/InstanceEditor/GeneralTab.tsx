import { backdropGallery, resolveInstanceBackdrop } from '../../data/backdrops';
import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem, instanceIcons } from '../Shared/InstanceEmblem';
import { fieldClass } from '../Shared/styles';

function InstanceIconGallery({ value, change }: { value: string; change: (kind: string) => void }) {
  const chosen = instanceIcons.find(item => item.id === value) || instanceIcons[0];

  return (
    <fieldset className="rounded-lg border border-[var(--line-strong)] bg-[var(--panel)] p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-[var(--ink)]">Instance icon</legend>
        <span className="font-mono text-xs text-[var(--muted)]">
          <span className="text-[var(--gold)]">{chosen.name}</span> · {chosen.hint}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {instanceIcons.map(item => {
          const selected = value === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={`${item.name} — ${item.hint}`}
              aria-label={`Use ${item.name} icon`}
              aria-pressed={selected}
              onClick={() => change(item.id)}
              className={`group relative flex flex-col items-center justify-center gap-1 rounded-md border px-2 py-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
                selected
                  ? 'border-[var(--line-hover)] bg-white/[0.08]'
                  : 'border-[var(--line)] bg-[var(--inset)] hover:border-[var(--line-strong)] hover:bg-[var(--panel-elevated)]'
              }`}
            >
              {selected && (
                <span className="absolute top-1.5 right-1.5 text-[var(--gold-bright)]" aria-hidden="true">
                  <Icon name="check" className="h-3 w-3" />
                </span>
              )}
              <InstanceEmblem kind={item.id} className="h-7 w-7 transition-transform duration-150 group-hover:scale-105" />
              <span
                className={`w-full truncate text-[11px] font-medium leading-tight ${
                  selected ? 'text-[var(--gold-bright)]' : 'text-[var(--muted)] group-hover:text-[var(--ink)]'
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function StageBackdropGallery({
  kind,
  value,
  change,
}: {
  kind: string;
  value?: string;
  change: (backdrop?: string) => void;
}) {
  const active = resolveInstanceBackdrop(kind, value);

  return (
    <fieldset className="rounded-lg border border-[var(--line-strong)] bg-[var(--panel)] p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-[var(--ink)]">Stage backdrop</legend>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[var(--gold)]">{active.name}</span>
          {value && (
            <button
              type="button"
              onClick={() => change(undefined)}
              className="text-xs font-medium text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
            >
              Match icon
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
        {backdropGallery.map(item => {
          const selected = active.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={`Use ${item.name} backdrop`}
              aria-pressed={selected}
              onClick={() => change(item.id)}
              className={`group relative overflow-hidden rounded-md border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
                selected ? 'border-[var(--gold)] ring-1 ring-[var(--gold)]/40' : 'border-[var(--line)] hover:border-[var(--line-strong)]'
              }`}
            >
              <div className="relative h-12 w-full bg-[var(--inset)]">
                <img
                  src={item.src}
                  alt={item.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-85 transition-transform duration-200 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" aria-hidden="true" />
                {selected && (
                  <span className="absolute top-1 right-1 rounded bg-black/70 p-0.5 text-[var(--gold-bright)]" aria-hidden="true">
                    <Icon name="check" className="h-3 w-3" />
                  </span>
                )}
                <span
                  className={`absolute right-1.5 bottom-1 left-1.5 truncate text-[10px] font-medium leading-tight ${
                    selected ? 'text-[var(--gold-bright)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {item.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface GeneralTabProps {
  draft: Instance;
  duplicateName: boolean;
  onChange: (values: Partial<Instance>) => void;
}

export function GeneralTab({ draft, duplicateName, onChange }: GeneralTabProps) {
  return (
    <>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Instance name
          <input
            autoComplete="off"
            value={draft.name}
            maxLength={48}
            onChange={e => onChange({ name: e.target.value })}
            placeholder="My survival world"
            className={fieldClass}
          />
        </label>
        <label className="text-sm font-medium">
          Group
          <input
            value={draft.group}
            maxLength={32}
            onChange={e => onChange({ group: e.target.value })}
            placeholder="Survival, Creative, Modded…"
            className={fieldClass}
          />
        </label>
      </div>

      {duplicateName && <p className="text-sm text-amber-200">An instance already uses this name.</p>}

      <InstanceIconGallery value={draft.kind} change={kind => onChange({ kind })} />
      <StageBackdropGallery kind={draft.kind} value={draft.backdrop} change={backdrop => onChange({ backdrop })} />

      <label className="block text-sm font-medium">
        Tags
        <input
          value={draft.tags || ''}
          onChange={e => onChange({ tags: e.target.value })}
          maxLength={100}
          placeholder="survival, shaders, friends"
          className={fieldClass}
        />
      </label>

      <label className="block text-sm font-medium">
        Notes
        <textarea
          value={draft.notes || ''}
          onChange={e => onChange({ notes: e.target.value })}
          maxLength={1000}
          rows={3}
          placeholder="Server rules, pack notes, or reminders…"
          className={`${fieldClass} py-2.5`}
        />
      </label>
    </>
  );
}
