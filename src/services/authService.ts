import { getSupabaseClient, supabase } from '@/lib/supabase';
import type {
  ProfileRow,
  ServiceResult,
  SignInCredentials,
  SignUpCredentials,
  UserProfile,
} from '@/types';

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    universityEmail: row.university_email,
    studentOrStaffId: row.student_or_staff_id,
    department: row.department,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const authService = {
  async signIn({ email, password }: SignInCredentials): Promise<ServiceResult<UserProfile | null>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { data: null, error: error.message };
      }

      if (!data.user) {
        return { data: null, error: 'Unable to verify user session.' };
      }

      const profile = await authService.getProfile(data.user.id);
      return { data: profile.data, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Sign-in failed.',
      };
    }
  },

  async signUp(credentials: SignUpCredentials): Promise<ServiceResult<{ needsEmailVerification: boolean }>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client.auth.signUp({
        email: credentials.email.trim(),
        password: credentials.password,
        options: {
          data: {
            full_name: credentials.fullName.trim(),
            department: credentials.department?.trim() || null,
            student_or_staff_id: credentials.studentOrStaffId?.trim() || null,
          },
        },
      });

      if (error) {
        return { data: null, error: error.message };
      }

      return {
        data: { needsEmailVerification: !data.session },
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Account registration failed.',
      };
    }
  },

  async signOut(): Promise<ServiceResult<null>> {
    if (!supabase) {
      return { data: null, error: null };
    }

    const { error } = await supabase.auth.signOut();
    return { data: null, error: error ? error.message : null };
  },

  async getProfile(userId: string): Promise<ServiceResult<UserProfile>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        return { data: null, error: error.message };
      }

      if (!data) {
        return { data: null, error: null };
      }

      return { data: mapProfileRow(data), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to load profile.',
      };
    }
  },
};
