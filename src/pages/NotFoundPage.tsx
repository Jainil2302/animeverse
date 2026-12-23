import { Sparkles } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function NotFoundPage() {
  return (
    <div className="ambient-mesh flex min-h-[80vh] items-center justify-center px-4 pt-20">
      <EmptyState
        icon={<Sparkles className="h-7 w-7" />}
        title="404 — Lost in the Multiverse"
        description="The page you're looking for drifted into another dimension. Let's get you back to trending anime!"
        actionLabel="Return to Home"
        actionTo="/"
      />
    </div>
  );
}
