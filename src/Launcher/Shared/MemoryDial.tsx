import { useEffect, useState } from 'react';
import { memoryLabel } from '../../utils/format';

interface MemoryDialProps {
  value: number;
  change: (value: number) => void;
  id: string;
}

export function MemoryDial({ value, change, id }: MemoryDialProps) {
  const min = 512;
  const max = 16384;
  const step = 256;

  const [typed, setTyped] = useState(String(value));
  useEffect(() => {
    setTyped(String(value));
  }, [value]);

  const set = (n: number) => change(Math.max(min, Math.min(max, Math.round(n))));
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="min-w-0 basis-[220px] flex-1">
          <div className="relative flex h-11 items-center overflow-hidden rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-2 shadow-[inset_0_1px_3px_#0006]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 inset-y-0 flex items-center justify-between">
              {Array.from({ length: 33 }, (_, index) => (
                <span
                  key={index}
                  className={`${index % 4 === 0 ? 'h-4 bg-[var(--muted)]/55' : 'h-2 bg-[var(--muted)]/25'} w-px`}
                />
              ))}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-1.5 h-px rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-[var(--gold)]" style={{ width: `${percentage}%` }} />
            </div>
            <input
              id={`${id}-wheel`}
              type="range"
              aria-label="Maximum memory tuning wheel"
              aria-valuetext={`${value} MiB`}
              min={min}
              max={max}
              step={step}
              value={Math.max(min, Math.min(max, Math.round(value / step) * step))}
              onChange={event => set(Number(event.target.value))}
              className="relative z-10 min-h-11 w-full cursor-ew-resize appearance-none rounded-md bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] [&::-webkit-slider-runnable-track]:h-6 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#f4d6a6] [&::-webkit-slider-thumb]:bg-[repeating-linear-gradient(0deg,#a47e50_0px,#a47e50_1px,#e4bd85_1px,#e4bd85_3px)] [&::-webkit-slider-thumb]:shadow-[0_1px_3px_#0008] [&::-moz-range-track]:h-6 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#f4d6a6] [&::-moz-range-thumb]:bg-[repeating-linear-gradient(0deg,#a47e50_0px,#a47e50_1px,#e4bd85_1px,#e4bd85_3px)]"
            />
          </div>
          <div aria-hidden="true" className="mt-1.5 flex justify-between font-mono text-xs tabular-nums text-[var(--muted)]">
            <span>512</span>
            <span>8,192</span>
            <span>16,384 MiB</span>
          </div>
        </div>

        <div className="w-[116px] shrink-0">
          <label htmlFor={`${id}-mib`} className="sr-only">
            Exact allocation in MiB
          </label>
          <div className="flex min-h-11 items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-3 focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[rgba(236,194,131,0.28)]">
            <input
              id={`${id}-mib`}
              aria-label="Maximum memory in MiB"
              type="number"
              min={min}
              max={max}
              step="1"
              inputMode="numeric"
              value={typed}
              onChange={event => {
                setTyped(event.target.value);
                const n = Number(event.target.value);
                if (event.target.value && Number.isInteger(n) && n >= min && n <= max) change(n);
              }}
              onBlur={() => {
                const n = Number(typed);
                const next = Number.isFinite(n) && typed !== '' ? Math.max(min, Math.min(max, Math.round(n))) : value;
                set(next);
                setTyped(String(next));
              }}
              className="min-h-11 w-full min-w-0 bg-transparent font-mono text-sm font-medium tabular-nums text-[var(--ink)] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <span className="text-xs text-[var(--muted)]">MiB</span>
          </div>
          <p className="mt-1.5 text-right font-mono text-xs tabular-nums text-[var(--muted)]">{memoryLabel(value / 1024)}</p>
        </div>
      </div>

      <p className="text-xs leading-5 text-[var(--muted)]">Drag for 256 MiB steps or enter an exact MiB value on the right.</p>
    </div>
  );
}
