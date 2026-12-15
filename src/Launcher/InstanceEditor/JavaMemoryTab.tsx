import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { MemoryDial } from '../Shared/MemoryDial';
import { Toggle } from '../Shared/Toggle';
import { fieldClass, settingsCardClass } from '../Shared/styles';

interface JavaMemoryTabProps {
  draft: Instance;
  globalMemory: number;
  minimumMiB: number;
  maximumMiB: number;
  onChange: (values: Partial<Instance>) => void;
  onAdvancedChange: (key: string, value: string | boolean) => void;
}

export function JavaMemoryTab({
  draft,
  globalMemory,
  minimumMiB,
  maximumMiB,
  onChange,
  onAdvancedChange,
}: JavaMemoryTabProps) {
  return (
    <>
      <section aria-labelledby="instance-memory-heading" className={`${settingsCardClass} space-y-5`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 id="instance-memory-heading" className="flex items-center gap-2 text-base font-semibold">
              <Icon name="settings" className="h-4 w-4 text-[var(--gold)]" />
              Memory allocation
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
              Override for this instance, or inherit the {Math.round(globalMemory * 1024).toLocaleString()} MiB global
              default.
            </p>
          </div>
          <Toggle
            label="Override instance memory"
            value={draft.memory !== undefined}
            change={value => onChange({ memory: value ? globalMemory : undefined })}
          />
        </div>

        {draft.memory !== undefined ? (
          <div className="space-y-3 border-t border-[var(--line)] pt-5">
            <h4 className="text-sm font-medium">
              Maximum memory <span className="ml-1 font-normal text-[var(--muted)]">· Java heap ceiling</span>
            </h4>
            <MemoryDial id="instance-memory" value={maximumMiB} change={mib => onChange({ memory: mib / 1024 })} />
          </div>
        ) : (
          <p className="rounded-md border border-[var(--line)] bg-[var(--inset)] px-4 py-3 font-mono text-sm tabular-nums text-[var(--green)]">
            Using launcher default · {maximumMiB.toLocaleString()} MiB
          </p>
        )}

        <div className="border-t border-[var(--line)] pt-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 basis-[210px] flex-1">
              <label htmlFor="instance-min-memory" className="text-sm font-medium">
                Minimum memory
              </label>
              <p id="minimum-memory-help" className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                Java’s starting heap (-Xms). Use 0 for automatic.
              </p>
            </div>
            <div className="flex w-[140px] items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-3 focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[rgba(236,194,131,0.28)]">
              <input
                id="instance-min-memory"
                aria-describedby="minimum-memory-help"
                type="number"
                min="0"
                max={maximumMiB}
                step="1"
                value={String(draft.advanced?.minMemoryMiB ?? minimumMiB)}
                onChange={e => onAdvancedChange('minMemoryMiB', e.target.value)}
                className="min-h-11 w-full min-w-0 bg-transparent font-mono text-sm font-semibold tabular-nums outline-none"
              />
              <span className="text-xs text-[var(--gold)]">MiB</span>
            </div>
          </div>
        </div>
      </section>

      <section className={`${settingsCardClass} space-y-4`}>
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Icon name="folder" className="h-4 w-4 text-[var(--gold)]" />
            Java runtime
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
            Choose a runtime independently from memory allocation.
          </p>
        </div>

        <label className="block text-sm">
          Preferred Java version
          <select
            value={String(draft.advanced?.javaVersion || 'Auto')}
            onChange={e => onAdvancedChange('javaVersion', e.target.value)}
            className={fieldClass}
          >
            {['Auto', 'Java 8', 'Java 17', 'Java 21'].map(v => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          Java executable override
          <input
            value={draft.javaPath || ''}
            onChange={e => onChange({ javaPath: e.target.value })}
            maxLength={1000}
            placeholder="Inherit automatic Java selection"
            className={fieldClass}
          />
        </label>
      </section>

      <section className={`${settingsCardClass} flex items-center justify-between gap-4`}>
        <div>
          <h3 className="text-sm font-semibold">Verify Java compatibility</h3>
          <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
            Check runtime compatibility before launching.
          </p>
        </div>
        <Toggle
          label="Check Java compatibility"
          value={draft.advanced?.javaChecks !== false}
          change={v => onAdvancedChange('javaChecks', v)}
        />
      </section>

      <section className={`${settingsCardClass} space-y-3`}>
        <label htmlFor="instance-jvm" className="text-base font-semibold">
          Additional JVM arguments
        </label>
        <p className="text-sm leading-6 text-[var(--muted)]">
          Advanced Java flags. Memory flags -Xms and -Xmx belong in the controls above.
        </p>
        <textarea
          id="instance-jvm"
          value={draft.jvm || ''}
          onChange={e => onChange({ jvm: e.target.value })}
          maxLength={1000}
          rows={3}
          placeholder="-XX:+UseG1GC"
          className={`${fieldClass} py-2.5 font-mono`}
        />
      </section>
    </>
  );
}
