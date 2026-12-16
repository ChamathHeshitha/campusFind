import { Compass, Lock, Mail, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, CardContent, Input } from '@/components/ui';
import { BRAND_INFO } from '@/constants';
import { useAuth } from '@/hooks';
import { cn, isValidEmail } from '@/utils';

type AuthMode = 'signin' | 'signup';

export function AuthPage() {
  const { signIn, signUp, isConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    setIsSubmitting(true);

    if (mode === 'signin') {
      const result = await signIn({ email, password });
      setIsSubmitting(false);
      if (result.error) {
        setErrorMessage(result.error);
        return;
      }
      navigate(redirectTarget, { replace: true });
      return;
    }

    const result = await signUp({ fullName, email, password });
    setIsSubmitting(false);
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }

    if (result.data?.needsEmailVerification) {
      setSuccessMessage(
        'Account created! Check your email to confirm, or disable "Confirm email" in Supabase Auth settings for instant login.',
      );
    } else {
      navigate(redirectTarget, { replace: true });
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold text-white">{BRAND_INFO.name} Portal</h1>
        <p className="mt-1 text-sm text-zinc-400">{BRAND_INFO.tagline}</p>
      </div>

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="grid grid-cols-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
            {(['signin', 'signup'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={cn(
                  'rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer',
                  mode === tab
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-zinc-400 hover:text-orange-400',
                )}
              >
                {tab === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {!isConfigured && (
            <Alert variant="warning" title="Supabase Auth Not Configured">
              Add <code className="rounded bg-zinc-900 px-1 py-0.5 text-xs">VITE_SUPABASE_URL</code>{' '}
              and <code className="rounded bg-zinc-900 px-1 py-0.5 text-xs">VITE_SUPABASE_ANON_KEY</code>{' '}
              to <code className="rounded bg-zinc-900 px-1 py-0.5 text-xs">.env.local</code> to sign
              in.
            </Alert>
          )}

          {errorMessage && <Alert variant="error">{errorMessage}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Rivera"
                leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isSubmitting}
              disabled={!isConfigured}
            >
              {mode === 'signin' ? 'Sign In to CampusFind' : 'Create Account'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
