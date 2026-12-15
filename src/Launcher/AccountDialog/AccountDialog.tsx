import { Modal } from '../Shared/Modal';

export function AccountDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Hello, Steve." close={onClose}>
      <p className="text-base font-semibold">
        Steve <span className="ml-2 text-xs font-normal text-[var(--muted)]">· Local profile</span>
      </p>
      <p className="my-5 text-sm leading-6 text-[var(--muted)]">
        You’re signed in with a local offline profile. Microsoft sign-in and skin sync connect through the desktop
        authentication broker. Instances and settings stay saved on this device.
      </p>
      <button
        type="button"
        onClick={onClose}
        className="flint-action w-full border-transparent bg-[var(--gold)] text-[#1c150c] hover:bg-[var(--gold-bright)]"
      >
        Done
      </button>
    </Modal>
  );
}
