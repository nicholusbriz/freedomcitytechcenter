'use client';

import Modal from '@/components/ui/Modal';
import LoginForm from '@/components/auth/LoginForm';
import RegisterForm from '@/components/auth/RegisterForm';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

export type AuthView = 'login' | 'register' | 'forgot';

interface AuthModalProps {
  isOpen: boolean;
  view: AuthView;
  onClose: () => void;
  onViewChange: (view: AuthView) => void;
}

const copy: Record<AuthView, { title: string; description?: string }> = {
  login: {
    title: 'Welcome back',
    description: 'Sign in to continue to your dashboard.',
  },
  register: {
    title: 'Create your account',
    description: 'Join Freedom Tech Center and start learning.',
  },
  forgot: {
    title: 'Reset your password',
    description: 'We will help you get back into your account.',
  },
};

export default function AuthModal({ isOpen, view, onClose, onViewChange }: AuthModalProps) {
  const { title, description } = copy[view];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} description={description}>
      {view === 'login' && (
        <LoginForm
          onSwitchToRegister={() => onViewChange('register')}
          onForgotPassword={() => onViewChange('forgot')}
          onSuccess={onClose}
        />
      )}
      {view === 'register' && (
        <RegisterForm
          onSwitchToLogin={() => onViewChange('login')}
          onSuccess={onClose}
        />
      )}
      {view === 'forgot' && (
        <ForgotPasswordForm onBackToLogin={() => onViewChange('login')} />
      )}
    </Modal>
  );
}
