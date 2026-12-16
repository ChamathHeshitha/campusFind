import type { Session, User } from '@supabase/supabase-js';
import type { Database, UserRole } from './database';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export interface UserProfile {
  id: string;
  fullName: string;
  universityEmail: string;
  studentOrStaffId: string | null;
  department: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isConfigured: boolean;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials {
  fullName: string;
  email: string;
  password: string;
  department?: string;
  studentOrStaffId?: string;
}
