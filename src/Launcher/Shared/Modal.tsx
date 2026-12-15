import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { buttonClass } from './styles';

interface ModalProps {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  footer?: ReactNode;
}

export function Modal({ title, children, close, wide = false, footer }: ModalProps) {
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    root.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        closeRef.current();
      }
      if (e.key !== 'Tab') return;

      const elements = root.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]',
      );
      if (!elements?.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (e.shiftKey && (document.activeElement === first || document.activeElement === root.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-md"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={root}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`flex max-h-[90dvh] min-h-0 w-full flex-col ${
          wide ? 'max-w-4xl' : 'max-w-md'
        } overflow-hidden rounded-lg border border-[var(--line-strong)] bg-[var(--modal)] text-[var(--ink)] shadow-[0_24px_72px_rgba(0,0,0,0.75)] outline-none`}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--chrome-sub)] px-5 py-3">
          <h2 id="modal-title" className="min-w-0 break-words font-['Outfit'] text-base font-semibold tracking-tight">
            {title}
          </h2>
          <button
            onClick={close}
            aria-label="Close dialog"
            className={`${buttonClass} shrink-0 px-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--ink)]`}
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="relative z-10 shrink-0 border-t border-[var(--line)] bg-[var(--chrome-sub)] px-5 py-3 shadow-[0_-8px_24px_#0004]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
