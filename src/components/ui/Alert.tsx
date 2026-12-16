import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<AlertVariant, { container: string; icon: typeof Info }> = {
  info: {
    container: 'border-orange-500/30 bg-orange-500/10 text-orange-100',
    icon: Info,
  },
  success: {
    container: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
    icon: TriangleAlert,
  },
  error: {
    container: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
    icon: AlertCircle,
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  action,
  className,
}: AlertProps) {
  const { container, icon: Icon } = ALERT_STYLES[variant];

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between',
        container,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="text-sm leading-relaxed">
          {title && <p className="font-semibold">{title}</p>}
          <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
