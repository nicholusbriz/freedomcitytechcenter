'use client';

import PageHeader from '@/components/ui/PageHeader';
import CleaningSection from '@/components/dashboard/cleaning/CleaningSection';

export default function CleaningDayPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Cleaning Day Registration"
        description="Register for your cleaning day assignment."
      />
      <CleaningSection />
    </div>
  );
}
