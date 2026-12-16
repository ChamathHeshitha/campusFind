import { Compass, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND_INFO } from '@/constants';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-black text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold text-white">
                {BRAND_INFO.name}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-orange-400">{BRAND_INFO.tagline}</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {BRAND_INFO.shortDescription}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/browse" className="transition-colors hover:text-orange-400">
                  Browse Lost &amp; Found
                </Link>
              </li>
              <li>
                <Link to="/report" className="transition-colors hover:text-orange-400">
                  Report an Item
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-orange-400">
                  My Activity Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth" className="transition-colors hover:text-orange-400">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Safe Campus Handover
            </h3>
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 text-xs leading-relaxed text-zinc-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                Meet in well-lit campus common areas such as the Student Union or Campus Security
                desk when returning belongings.
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-zinc-800 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} {BRAND_INFO.name}. Lost &amp; Found Management System.</p>
          <p>Built with React, TypeScript, Tailwind CSS &amp; Supabase</p>
        </div>
      </div>
    </footer>
  );
}
