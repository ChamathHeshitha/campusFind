import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services';
import type {
  AuthState,
  SignInCredentials,
  SignUpCredentials,
  UserProfile,
} from '@/types';
import { AuthContext, type AuthContextValue } from './auth-context';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    isLoading: env.isSupabaseConfigured,
    isConfigured: env.isSupabaseConfigured,
  });

  const loadProfile = useCallback(async (userId: string) => {
    const result = await authService.getProfile(userId);
    setState((prev) => ({
      ...prev,
      profile: result.data,
    }));
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!isMounted) return;
      const session = data.session ?? null;
      const user = session?.user ?? null;

      let profile: UserProfile | null = null;
      if (user) {
        const res = await authService.getProfile(user.id);
        profile = res.data;
      }

      if (!isMounted) return;
      setState({
        user,
        session,
        profile,
        isLoading: false,
        isConfigured: true,
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setState((prev) => ({
        ...prev,
        session,
        user,
        profile: user ? prev.profile : null,
        isLoading: false,
      }));

      if (user) {
        void loadProfile(user.id);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    return authService.signIn(credentials);
  }, []);

  const signUp = useCallback(async (credentials: SignUpCredentials) => {
    return authService.signUp(credentials);
  }, []);

  const signOut = useCallback(async () => {
    const result = await authService.signOut();
    if (!result.error) {
      setState((prev) => ({
        ...prev,
        user: null,
        session: null,
        profile: null,
      }));
    }
    return result;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (state.user) {
      await loadProfile(state.user.id);
    }
  }, [state.user, loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [state, signIn, signUp, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
