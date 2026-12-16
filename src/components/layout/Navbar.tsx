import { Compass, LogIn, LogOut, Menu, PlusCircle, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BRAND_INFO, PRIMARY_NAV_ITEMS } from '@/constants';
import { useAuth } from '@/hooks';
import { cn, getInitials } from '@/utils';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavItems = PRIMARY_NAV_ITEMS.filter(
    (item) => !item.requiresAuth || Boolean(user),
  );

  const displayName =
    profile?.fullName ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    'Campus User';

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-black/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white shadow-xs">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-white">
              {BRAND_INFO.name}
            </span>
            <span className="hidden text-[11px] font-medium text-orange-400 sm:block">
              Campus Lost &amp; Found
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-orange-500/15 text-orange-400 font-semibold'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-orange-400',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report Item
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-sm text-zinc-100 transition-colors hover:border-orange-500/60"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                  {getInitials(displayName)}
                </span>
                <span className="max-w-[120px] truncate font-medium">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-orange-500/60 hover:text-orange-400 cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-100 transition-colors hover:border-orange-500/60 hover:bg-zinc-800"
            >
              <LogIn className="h-4 w-4 text-orange-400" aria-hidden="true" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900 md:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive
                      ? 'bg-orange-500/15 text-orange-400 font-semibold'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-orange-400',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-zinc-800 pt-4">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2.5 text-sm font-medium text-white"
                >
                  <User className="h-4 w-4 text-orange-400" />
                  <span className="truncate">{displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2.5 text-left text-sm font-medium text-zinc-300 hover:bg-zinc-900 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" />
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
