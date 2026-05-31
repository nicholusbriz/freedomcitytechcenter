'use client';

import { useState } from 'react';
import { useForgotPassword, useResetPassword } from '@/lib/hooks/useAuth';
import { forgotPasswordSchema, resetPasswordSchema } from '@/lib/validations/auth';
import { getErrorMessage } from '@/lib/api/errors';
import Input from '@/components/ui/Input';
import PasswordToggle from '@/components/ui/PasswordToggle';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export default function ForgotPasswordForm({ onBackToLogin }: ForgotPasswordFormProps) {
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const forgotMutation = useForgotPassword();
  const resetMutation = useResetPassword();

  const sendResetCode = async () => {
    setMessage('');
    setFieldErrors({});
    setIsSuccess(false);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors({ email: parsed.error.issues[0]?.message ?? 'Invalid email' });
      return;
    }

    try {
      const result = await forgotMutation.mutateAsync(parsed.data.email);
      setMessage(
        result.devCode
          ? `${result.message} Dev code: ${result.devCode}`
          : result.message || 'Reset code sent. Check your email.'
      );
      setIsSuccess(true);
      setStep('reset');
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to send reset code'));
      setIsSuccess(false);
    }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendResetCode();
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setFieldErrors({});
    setIsSuccess(false);

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    const parsed = resetPasswordSchema.safeParse({ email, code, newPassword });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        errors[String(issue.path[0])] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    try {
      await resetMutation.mutateAsync(parsed.data);
      setMessage('Password updated. You can sign in now.');
      setIsSuccess(true);
      setTimeout(onBackToLogin, 1500);
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to reset password'));
    }
  };

  if (step === 'email') {
    return (
      <form onSubmit={handleSendCode} className="space-y-4" noValidate>
        {message && (
          <Alert variant={isSuccess ? 'success' : 'error'}>{message}</Alert>
        )}
        <p className="text-sm text-slate-600">
          Enter your email and we&apos;ll send a 6-digit code to reset your password.
        </p>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          error={fieldErrors.email}
        />
        <Button type="submit" fullWidth disabled={forgotMutation.isPending}>
          {forgotMutation.isPending ? 'Sending…' : 'Send reset code'}
        </Button>
        <p className="text-center text-sm text-slate-600">
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-medium text-primary-600 hover:text-primary-700"
          >
            Back to sign in
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleReset} className="space-y-4" noValidate>
      {message && (
        <Alert variant={isSuccess ? 'success' : 'error'}>{message}</Alert>
      )}
      <Input
        label="6-digit code"
        maxLength={6}
        inputMode="numeric"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        placeholder="000000"
        className="text-center text-lg tracking-[0.3em]"
        error={fieldErrors.code}
      />
      <PasswordToggle
        label="New password"
        value={newPassword}
        onChange={setNewPassword}
        autoComplete="new-password"
        error={fieldErrors.newPassword}
      />
      <PasswordToggle
        label="Confirm password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
      />
      <Button type="submit" fullWidth disabled={resetMutation.isPending}>
        {resetMutation.isPending ? 'Updating…' : 'Update password'}
      </Button>
      <div className="flex flex-col gap-2 text-center text-sm">
        <button
          type="button"
          onClick={sendResetCode}
          disabled={forgotMutation.isPending}
          className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
        >
          {forgotMutation.isPending ? 'Sending…' : 'Resend code'}
        </button>
        <button
          type="button"
          onClick={onBackToLogin}
          className="font-medium text-primary-600 hover:text-primary-700"
        >
          Back to sign in
        </button>
      </div>
    </form>
  );
}
