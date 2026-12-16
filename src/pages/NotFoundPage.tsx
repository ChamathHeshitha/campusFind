import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-orange-400">404 Error</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Looks like this route wandered off campus. Let&apos;s bring you back to CampusFind.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button>Go Home</Button>
        </Link>
        <Link to="/browse">
          <Button variant="outline">Browse Items</Button>
        </Link>
      </div>
    </div>
  );
}
