'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRegister } from '@/lib/hooks/useAuth';
import { registerSchema } from '@/lib/validations/auth';
import type { RegisterData } from '@/lib/types/user';
import { getErrorMessage } from '@/lib/api/errors';
import Input from '@/components/ui/Input';
import PasswordToggle from '@/components/ui/PasswordToggle';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  onSuccess?: () => void;
}

const emptyForm: RegisterData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
};

export default function RegisterForm({ onSwitchToLogin, onSuccess }: RegisterFormProps) {
  const router = useRouter();
  const registerMutation = useRegister();
  const [form, setForm] = useState<RegisterData>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const update = (field: keyof RegisterData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const parsed = registerSchema.safeParse(form);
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
      await registerMutation.mutateAsync(parsed.data);
      onSuccess?.();
      router.replace('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="First name"
          autoComplete="given-name"
          value={form.firstName}
          onChange={(e) => update('firstName', e.target.value)}
          error={fieldErrors.firstName}
        />
        <Input
          label="Last name"
          autoComplete="family-name"
          value={form.lastName}
          onChange={(e) => update('lastName', e.target.value)}
          error={fieldErrors.lastName}
        />
      </div>

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={(e) => update('email', e.target.value)}
        placeholder="you@example.com"
        error={fieldErrors.email}
      />

      <Input
        label="Phone"
        type="tel"
        autoComplete="tel"
        value={form.phone}
        onChange={(e) => update('phone', e.target.value)}
        error={fieldErrors.phone}
      />

      <PasswordToggle
        label="Password"
        value={form.password}
        onChange={(value) => update('password', value)}
        autoComplete="new-password"
        error={fieldErrors.password}
      />

      <Button type="submit" fullWidth disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-medium text-primary-600 hover:text-primary-700"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
