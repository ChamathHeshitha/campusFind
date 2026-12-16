import { Loader2 } from 'lucide-react';
import { cn } from '@/utils';

interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({ label = 'Loading...', className }: SpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center gap-2.5 py-8 text-zinc-300', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-orange-500" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
