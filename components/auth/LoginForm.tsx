'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLogin } from '@/lib/hooks/useAuth';
import { loginSchema } from '@/lib/validations/auth';
import { getErrorMessage } from '@/lib/api/errors';
import Input from '@/components/ui/Input';
import PasswordToggle from '@/components/ui/PasswordToggle';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
  onSuccess?: () => void;
}

export default function LoginForm({
  onSwitchToRegister,
  onForgotPassword,
  onSuccess,
}: LoginFormProps) {
  const router = useRouter();
  const loginMutation = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0]);
        errors[key] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    try {
      await loginMutation.mutateAsync(parsed.data);
      onSuccess?.();
      router.replace('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && <Alert variant="error">{error}</Alert>}

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        error={fieldErrors.email}
      />

      <PasswordToggle
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        error={fieldErrors.password}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          Forgot password?
        </button>
      </div>

      <Button type="submit" fullWidth disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-medium text-primary-600 hover:text-primary-700"
        >
          Create account
        </button>
      </p>
    </form>
  );
}
