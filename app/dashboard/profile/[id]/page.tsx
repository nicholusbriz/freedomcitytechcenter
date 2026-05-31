'use client';

import { useParams } from 'next/navigation';
import UserProfile from '@/components/dashboard/users/UserProfile';

export default function UserProfileByIdPage() {
  const { id } = useParams();
  const userId = Array.isArray(id) ? id[0] : id;

  if (!userId) return null;

  return <UserProfile userId={userId} showBackLink />;
}
