import { createContext } from 'react';
import type {
  AuthState,
  ServiceResult,
  SignInCredentials,
  SignUpCredentials,
  UserProfile,
} from '@/types';

export interface AuthContextValue extends AuthState {
  signIn: (credentials: SignInCredentials) => Promise<ServiceResult<UserProfile | null>>;
  signUp: (
    credentials: SignUpCredentials,
  ) => Promise<ServiceResult<{ needsEmailVerification: boolean }>>;
  signOut: () => Promise<ServiceResult<null>>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
