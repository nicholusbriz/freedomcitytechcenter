'use client';

import { useState } from 'react';
import {
  useRegisterCleaningDay,
  useRemoveCleaningRegistration,
  useUserCleaning,
} from '@/lib/hooks/useCleaning';
import { getErrorMessage } from '@/lib/api/errors';
import Alert from '@/components/ui/Alert';

export default function StudentCleaningSection() {
  const { data, isLoading } = useUserCleaning();
  const registerMutation = useRegisterCleaningDay();
  const removeMutation = useRemoveCleaningRegistration();
  const [message, setMessage] = useState('');

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Loading cleaning day…</p>
      </section>
    );
  }

  if (!data) return null;

  const handleChangeDay = async (newDayId: string) => {
    setMessage('');
    try {
      if (data.myRegistration) {
        await removeMutation.mutateAsync(data.myRegistration.userId);
      }
      await registerMutation.mutateAsync(newDayId);
      setMessage('Your cleaning day has been updated.');
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to change cleaning day'));
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Cleaning Day Registration</h2>
      <p className="mt-1 text-sm text-slate-500">Select a cleaning day from the available weeks created by admin.</p>

      {message && (
        <div className="mt-4">
          <Alert variant={message.includes('failed') ? 'error' : 'success'}>{message}</Alert>
        </div>
      )}

      {data.myDay && (
        <div className="mt-4 rounded-xl bg-primary-50 px-4 py-4">
          <p className="font-semibold text-primary-900">
            Your assigned day: {data.myDay.dayOfWeek}, {data.myDay.cleaningDate}
          </p>
          <p className="mt-1 text-sm text-primary-700">
            {data.myDay.currentRegistrations}/{data.myDay.capacityLimit} users assigned ({data.myDay.spotsLeft} spots left)
          </p>
          {data.classmates.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium uppercase text-primary-600">Also on this day</p>
              <ul className="mt-1 space-y-1 text-sm text-primary-800">
                {data.classmates.map((c) => (
                  <li key={c.id}>
                    {c.firstName} {c.lastName}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-slate-900">
          {data.myRegistration ? 'Change your cleaning day' : 'Available Cleaning Days'}
        </h3>
        <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
          {data.allDays.map((day) => {
            const isAvailable = day.isOpen && !day.isFull;
            const isMyDay = data.myDay?.id === day.id;

            return (
              <div
                key={day.id}
                className={`flex items-center justify-between rounded-lg border p-3 ${isMyDay
                  ? 'border-primary-300 bg-primary-50'
                  : isAvailable && data.editsEnabled
                    ? 'border-green-200 bg-green-50 hover:border-green-300 cursor-pointer'
                    : 'border-slate-200 bg-slate-50'
                  }`}
                onClick={() => {
                  if (isAvailable && data.editsEnabled && !isMyDay) {
                    handleChangeDay(day.id);
                  }
                }}
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {day.weekLabel && <span className="text-xs font-semibold text-blue-600 mr-2">{day.weekLabel}</span>}
                    {day.dayOfWeek}, {day.cleaningDate}
                  </p>
                  <p className="text-xs text-slate-600">
                    {day.currentRegistrations}/{day.capacityLimit} registered ({day.spotsLeft} spots left)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isMyDay && (
                    <span className="text-xs font-medium text-primary-700">Your day</span>
                  )}
                  {!day.isOpen && (
                    <span className="text-xs text-slate-500">Closed</span>
                  )}
                  {day.isFull && (
                    <span className="text-xs text-red-600">Full</span>
                  )}
                  {!data.editsEnabled && isAvailable && !isMyDay && (
                    <span className="text-xs text-slate-500">Changes disabled</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!data.myRegistration && !data.editsEnabled && data.availableDays.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">No available cleaning days for registration.</p>
      )}

      {!data.editsEnabled && data.myRegistration && (
        <p className="mt-4 text-sm text-slate-500">Day changes are currently disabled by admin.</p>
      )}
    </section>
  );
}
