import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="mb-1.5 block text-sm font-medium text-zinc-200"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          'w-full rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500',
          'transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25',
          error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : 'border-zinc-700',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs font-medium text-rose-400">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-zinc-400">{helperText}</p>}
    </div>
  );
}
