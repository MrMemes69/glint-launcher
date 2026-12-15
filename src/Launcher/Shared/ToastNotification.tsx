import { Icon } from './Icon';

export function ToastNotification({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div role="status" className="flint-toast">
      <Icon name="check" className="h-4 w-4" />
      {message}
    </div>
  );
}
