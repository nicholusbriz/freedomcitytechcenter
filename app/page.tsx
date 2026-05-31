'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal, { type AuthView } from '@/components/auth/AuthModal';
import HomeLanding from '@/components/home/HomeLanding';
import HomePageSkeleton from '@/components/skeletons/HomePageSkeleton';

export default function Home() {
  const { user, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authView, setAuthView] = useState<AuthView>('login');

  const openAuth = (view: AuthView) => {
    setAuthView(view);
    setAuthOpen(true);
  };

  if (loading) {
    return <HomePageSkeleton />;
  }

  return (
    <>
      <HomeLanding
        isAuthenticated={!!user}
        onLogin={() => openAuth('login')}
        onRegister={() => openAuth('register')}
      />
      {!user && (
        <AuthModal
          isOpen={authOpen}
          view={authView}
          onClose={() => setAuthOpen(false)}
          onViewChange={setAuthView}
        />
      )}
    </>
  );
}
