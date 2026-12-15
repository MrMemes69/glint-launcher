import { useEffect, useRef, useState } from 'react';
import type { Instance } from '../../types/launcher';
import { memoryLabel } from '../../utils/format';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem } from '../Shared/InstanceEmblem';
import { Modal } from '../Shared/Modal';

interface LaunchDialogProps {
  instance: Instance;
  memory: number;
  checks: boolean;
  reducedMotion: boolean;
  onStarted: () => void;
  close: () => void;
}

export function LaunchDialog({
  instance,
  memory,
  checks,
  reducedMotion,
  onStarted,
  close,
}: LaunchDialogProps) {
  const steps = checks
    ? [
        `Verifying Java runtime & ${memoryLabel(memory)} allocation`,
        `Resolving ${instance.loader} ${instance.version}`,
        'Starting Minecraft client',
      ]
    : [`Starting ${instance.name}`];

  const [stepIndex, setStepIndex] = useState(reducedMotion ? steps.length : 0);
  const startedRef = useRef(false);
  const onStartedRef = useRef(onStarted);
  onStartedRef.current = onStarted;
  const running = stepIndex >= steps.length;

  useEffect(() => {
    if (running) {
      if (!startedRef.current) {
        startedRef.current = true;
        onStartedRef.current();
      }
      return;
    }
    const timer = window.setTimeout(() => setStepIndex(i => i + 1), 460);
    return () => window.clearTimeout(timer);
  }, [running, stepIndex]);

  const progress = running ? 100 : Math.round(((stepIndex + 0.35) / steps.length) * 100);

  return (
    <Modal title={running ? 'Session active' : `Launching ${instance.name}`} close={close}>
      <div className="flex items-center gap-4 rounded-lg border border-[var(--line-strong)] bg-[var(--inset)] p-4">
        <InstanceEmblem kind={instance.kind} className="h-11 w-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold">{instance.name}</p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[var(--muted)]">
            {instance.loader} · {instance.version} · {memoryLabel(memory)} RAM
          </p>
        </div>
      </div>

      <div className="my-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className={running ? 'font-semibold text-[var(--green)]' : 'text-[var(--ink)]'}>
            {running ? 'Client running' : steps[stepIndex]}
          </span>
          <span className="font-mono tabular-nums text-[var(--muted)]">{progress}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--line)] bg-[var(--inset)]">
          <div
            className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>

        {checks && (
          <ul className="space-y-2 pt-2">
            {steps.map((label, idx) => {
              const done = running || idx < stepIndex;
              const active = !running && idx === stepIndex;
              return (
                <li
                  key={label}
                  className={`flex items-center gap-2.5 text-sm ${
                    done ? 'text-[var(--ink)]' : active ? 'text-[var(--gold)]' : 'text-[var(--muted)]/60'
                  }`}
                >
                  <Icon name={done ? 'check' : 'chevron'} className={`h-4 w-4 ${done ? 'text-[var(--green)]' : ''}`} />
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {running && (
        <p className="mb-5 text-xs leading-5 text-[var(--muted)]">
          Session logged to Activity. Native JVM execution runs in the packaged desktop build.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {running ? (
          <>
            <button type="button" onClick={close} className="flint-action flint-primary flex-1">
              Minimize to launcher
            </button>
            <button type="button" onClick={close} className="flint-action flint-danger">
              Stop session
            </button>
          </>
        ) : (
          <button type="button" onClick={close} className="flint-action w-full">
            Cancel launch
          </button>
        )}
      </div>
    </Modal>
  );
}
