export interface NavRouteItem {
  label: string;
  to: string;
  requiresAuth?: boolean;
}

export const BRAND_INFO = {
  name: 'CampusFind',
  tagline: "Lost Something? Found Something? Let's Bring It Back.",
  shortDescription:
    'A centralized campus Lost & Found portal to report, discover, and return lost belongings quickly.',
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavRouteItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Browse Items', to: '/browse' },
  { label: 'Report Item', to: '/report' },
  { label: 'My Activity', to: '/dashboard', requiresAuth: true },
] as const;
