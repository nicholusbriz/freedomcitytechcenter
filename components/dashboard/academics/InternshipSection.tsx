'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUpdateInternship } from '@/lib/hooks/useAcademics';
import { getErrorMessage } from '@/lib/api/errors';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';

export default function InternshipSection() {
  const { user } = useAuth();
  const updateMutation = useUpdateInternship();
  const [isDoing, setIsDoing] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [syncedUserId, setSyncedUserId] = useState<string | undefined>();

  if (user?.internship && user.id !== syncedUserId) {
    setSyncedUserId(user.id);
    setIsDoing(user.internship.isDoing);
    setName(user.internship.name ?? '');
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await updateMutation.mutateAsync({
        isDoing,
        name: isDoing ? name.trim() || null : null,
      });
      setMessage('Internship info saved.');
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to save'));
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Internship</h2>
      <p className="mt-1 text-sm text-slate-500">Let us know if you are doing an internship this semester.</p>

      {message && (
        <div className="mt-4">
          <Alert variant="success">{message}</Alert>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="internship"
              checked={!isDoing}
              onChange={() => setIsDoing(false)}
            />
            No internship
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="internship"
              checked={isDoing}
              onChange={() => setIsDoing(true)}
            />
            Yes, I am doing an internship
          </label>
        </div>

        {isDoing && (
          <Input
            label="Internship name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Company or program name"
          />
        )}

        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? 'Saving…' : 'Save'}
        </Button>
      </form>
    </section>
  );
}
