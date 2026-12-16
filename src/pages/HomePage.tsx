import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  PackageCheck,
  PlusCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ItemGrid } from '@/components/items';
import { Button, Card, CardContent } from '@/components/ui';
import { BRAND_INFO } from '@/constants';
import { useItems, useItemStats } from '@/hooks';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Report in Seconds',
    description:
      'Log a lost or found item with campus location, date, category, and an optional photo stored securely in Supabase Storage.',
    icon: ClipboardList,
    accentClass: 'bg-orange-500/15 text-orange-400',
  },
  {
    step: '02',
    title: 'Search & Match',
    description:
      'Filter real-time campus listings by building, category, or keyword to locate matching belongings fast.',
    icon: Search,
    accentClass: 'bg-zinc-800 text-orange-400',
  },
  {
    step: '03',
    title: 'Connect & Resolve',
    description:
      'Send a pickup or return message directly on the item and mark the case Resolved in green once reunited.',
    icon: PackageCheck,
    accentClass: 'bg-emerald-500/15 text-emerald-400',
  },
] as const;

export function HomePage() {
  const { stats, isLoading: statsLoading } = useItemStats();
  const { items, isLoading, error, isConfigured, refetch } = useItems({ limit: 6 });

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-zinc-800 bg-gradient-to-br from-black via-zinc-950 to-zinc-900 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-orange-600/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-orange-300">
              <Compass className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              Campus Lost &amp; Found Portal
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {BRAND_INFO.tagline}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {BRAND_INFO.shortDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/browse">
                <Button
                  size="lg"
                  leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
                >
                  Browse Lost &amp; Found
                </Button>
              </Link>
              <Link to="/report">
                <Button
                  size="lg"
                  variant="outline"
                  leftIcon={<PlusCircle className="h-4 w-4 text-orange-400" aria-hidden="true" />}
                >
                  Report Lost or Found Item
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Stats Strip */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                Active Lost Reports
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-white">
                {statsLoading ? '—' : stats.totalLostOpen}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                Found Items Waiting
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-white">
                {statsLoading ? '—' : stats.totalFoundOpen}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Resolved Cases
                </p>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-1.5 font-display text-2xl font-bold text-white">
                {statsLoading ? '—' : stats.totalResolved}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">How CampusFind Works</h2>
            <p className="mt-1 text-sm text-zinc-400">
              A fast, simple workflow from reporting an item to reuniting it with its owner.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            Protected by Supabase Auth &amp; Row-Level Security
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon, accentClass }) => (
            <Card key={step}>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-bold text-zinc-600">{step}</span>
                </div>
                <h3 className="text-base font-bold text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Campus Reports */}
      <section className="border-t border-zinc-800 bg-black/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Recent Campus Reports</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Latest lost, found, and resolved listings fetched directly from Supabase.
              </p>
            </div>
            <Link to="/browse">
              <Button
                variant="outline"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                View All Reports
              </Button>
            </Link>
          </div>

          <ItemGrid
            items={items}
            isLoading={isLoading}
            error={error}
            isConfigured={isConfigured}
            onRetry={refetch}
          />
        </div>
      </section>
    </div>
  );
}
