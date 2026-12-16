import type { SelectOption } from '@/types';

export const CAMPUS_LOCATIONS: readonly SelectOption[] = [
  { value: 'Main Library', label: 'Main Library' },
  { value: 'Student Union Center', label: 'Student Union Center' },
  { value: 'Engineering & Science Hall', label: 'Engineering & Science Hall' },
  { value: 'Arts & Humanities Building', label: 'Arts & Humanities Building' },
  { value: 'Campus Cafeteria & Dining', label: 'Campus Cafeteria & Dining' },
  { value: 'Sports Complex & Gym', label: 'Sports Complex & Gym' },
  { value: 'Lecture Hall Complex', label: 'Lecture Hall Complex' },
  { value: 'Residence Halls & Dorms', label: 'Residence Halls & Dorms' },
  { value: 'Parking & Transit Hub', label: 'Parking & Transit Hub' },
  { value: 'Campus Security Desk', label: 'Campus Security Desk' },
] as const;
