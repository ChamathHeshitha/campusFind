import { Database } from 'lucide-react';
import { Alert } from '@/components/ui';
import { env } from '@/lib/env';

export function SupabaseConfigBanner() {
  if (env.isSupabaseConfigured) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <Alert
        variant="info"
        title="Connect Supabase to activate live campus data"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/30 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-orange-300">
            <Database className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
            .env.local required
          </span>
        }
      >
        Copy <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs">.env.example</code> to{' '}
        <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs">.env.local</code> with your
        Supabase URL &amp; anon key, then run{' '}
        <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs">supabase/schema.sql</code> in
        your Supabase SQL Editor.
      </Alert>
    </div>
  );
}
