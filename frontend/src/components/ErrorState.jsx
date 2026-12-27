import { CloudOff, RefreshCw } from 'lucide-react';
import EmptyState from './EmptyState';

// Shown when a list or page couldn't load, so it doesn't look empty.
export default function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      icon={CloudOff}
      title="This couldn't be loaded"
      message={message}
      action={<button onClick={() => onRetry()} className="btn-primary"><RefreshCw className="h-4 w-4" /> Try again</button>}
    />
  );
}
