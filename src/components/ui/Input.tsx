import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  className,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-zinc-200"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-500">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            'w-full rounded-lg border bg-zinc-950 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500',
            'transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25',
            leftIcon ? 'pl-10 pr-3.5' : 'px-3.5',
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : 'border-zinc-700',
            className,
          )}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-400">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-zinc-400">{helperText}</p>}
    </div>
  );
}
