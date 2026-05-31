'use client';

import { useState } from 'react';
import {
  useAdminCleaning,
  useApproveCleaningChange,
  useCreateCleaningWeek,
  useAdjustCleaningCapacity,
  useDenyCleaningChange,
  useManualAssignCleaning,
  useRemoveCleaningRegistration,
  useSearchUnassignedUsers,
  useToggleCleaningDay,
  useToggleCleaningEdits,
  useMarkCleaningAttendance,
  useDeleteCleaningDay,
} from '@/lib/hooks/useCleaning';
import { getErrorMessage } from '@/lib/api/errors';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';
import CleaningAttendance from '@/components/dashboard/cleaning/CleaningAttendance';
import CleaningDashboardSkeleton from '@/components/skeletons/CleaningDashboardSkeleton';

export default function CleaningDayDashboard() {
  const { data, isLoading } = useAdminCleaning();
  const createWeek = useCreateCleaningWeek();
  const toggleEdits = useToggleCleaningEdits();
  const toggleDay = useToggleCleaningDay();
  const adjustCap = useAdjustCleaningCapacity();
  const manualAssign = useManualAssignCleaning();
  const removeReg = useRemoveCleaningRegistration();
  const approve = useApproveCleaningChange();
  const deny = useDenyCleaningChange();
  const markAttendance = useMarkCleaningAttendance();
  const deleteDay = useDeleteCleaningDay();

  const [startDate, setStartDate] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [weekLabel, setWeekLabel] = useState('');
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [assignDayId, setAssignDayId] = useState('');
  const [message, setMessage] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [selectedDayForAttendance, setSelectedDayForAttendance] = useState<string | null>(null);

  const { data: searchData } = useSearchUnassignedUsers(search);

  const notify = (text: string, isError = false) => {
    setMessage(text);
    if (!isError) setTimeout(() => setMessage(''), 4000);
  };

  if (isLoading) return <CleaningDashboardSkeleton />;
  if (!data) return null;

  const handleCreateWeek = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createWeek.mutateAsync({
        startDate,
        capacityLimit: parseInt(capacity, 10) || 4,
        weekLabel,
      });
      notify(res.message);
      setStartDate('');
      setWeekLabel('');
    } catch (err) {
      notify(getErrorMessage(err, 'Failed'), true);
    }
  };

  const handleManualAssign = async () => {
    if (!selectedStudent || !assignDayId) return;
    try {
      const res = await manualAssign.mutateAsync({
        userId: selectedStudent,
        cleaningDayId: assignDayId,
      });
      notify(res.message);
      setSelectedStudent('');
      setSearch('');
    } catch (err) {
      notify(getErrorMessage(err, 'Assign failed'), true);
    }
  };

  const handleDeleteDay = async (dayId: string) => {
    if (!confirm('Are you sure you want to delete this cleaning day? This action cannot be undone.')) {
      return;
    }
    try {
      const res = await deleteDay.mutateAsync(dayId);
      const message = 'message' in res ? res.message : res.error || 'Cleaning day deleted successfully';
      notify(message);
    } catch (err) {
      notify(getErrorMessage(err, 'Delete failed'), true);
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <Alert variant={message.includes('failed') || message.includes('Failed') ? 'error' : 'success'}>
          {message}
        </Alert>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900">User day changes</h3>
            <p className="text-sm text-slate-500">
              {data.editsEnabled ? 'Students can request changes' : 'Changes disabled'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toggleEdits.mutate(!data.editsEnabled, {
                onSuccess: () =>
                  notify(data.editsEnabled ? 'Edits disabled' : 'Edits enabled'),
              })
            }
          >
            {data.editsEnabled ? 'Disable edits' : 'Enable edits'}
          </Button>
        </div>
      </section>

      {data.changeRequests.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
          <h3 className="font-semibold text-amber-900">Pending change requests</h3>
          <ul className="mt-3 space-y-3">
            {data.changeRequests.map((r) => (
              <li
                key={r.userId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-4 py-3 text-sm"
              >
                <span>
                  <strong>{r.userName}</strong> — {r.currentDay} → {r.requestedDay}
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      approve.mutate(r.userId, {
                        onSuccess: (res) => notify(res.message),
                        onError: (e) => notify(getErrorMessage(e, 'Failed'), true),
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      deny.mutate(r.userId, {
                        onSuccess: (res) => notify(res.message),
                      })
                    }
                  >
                    Deny
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900">Create weekly schedule</h3>
        <p className="mt-1 text-sm text-slate-500">Monday–Friday from the start date (5 days).</p>
        <form onSubmit={handleCreateWeek} className="mt-4 flex flex-wrap items-end gap-3">
          <Input
            label="Week start (Monday)"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="Week label (optional)"
            type="text"
            placeholder="e.g., Week 1, Week 2"
            value={weekLabel}
            onChange={(e) => setWeekLabel(e.target.value)}
            className="w-40"
          />
          <Input
            label="Capacity per day"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-28"
          />
          <Button type="submit" disabled={createWeek.isPending}>
            Create week
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900">Manual assign</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="min-w-[200px] flex-1">
            <Input
              label="Search unassigned student"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedStudent('');
              }}
              placeholder="Name or email"
            />
            {searchData?.users && searchData.users.length > 0 && (
              <ul className="mt-1 max-h-32 overflow-y-auto rounded-lg border border-slate-200 bg-white text-sm">
                {searchData.users.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className={`w-full px-3 py-2 text-left hover:bg-slate-50 ${selectedStudent === s.id ? 'bg-primary-50' : ''
                        }`}
                      onClick={() => {
                        setSelectedStudent(s.id);
                        setSearch(`${s.firstName} ${s.lastName}`);
                      }}
                    >
                      {s.firstName} {s.lastName} ({s.email})
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="min-w-[180px]">
            <label className="mb-1 block text-sm font-medium text-slate-700">Day</label>
            <select
              value={assignDayId}
              onChange={(e) => setAssignDayId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select day</option>
              {data.days.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.dayOfWeek} {d.cleaningDate}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={handleManualAssign} disabled={manualAssign.isPending}>
            Assign
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">Cleaning days</h3>
          <Button
            size="sm"
            variant={editMode ? 'primary' : 'secondary'}
            onClick={() => setEditMode(!editMode)}
          >
            {editMode ? 'Done Editing' : 'Edit'}
          </Button>
        </div>
        <div className="space-y-4">
          {data.days.map((day) => (
            <div key={day.id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {day.dayOfWeek} — {day.cleaningDate}
                  </p>
                  <p className="text-sm text-slate-500">
                    {day.currentRegistrations}/{day.capacityLimit} registered
                    {day.isFull && ' · Full'}
                    {!day.isOpen && ' · Closed'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    label="Capacity"
                    type="number"
                    min={1}
                    defaultValue={day.capacityLimit}
                    className="w-20"
                    onBlur={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (v && v !== day.capacityLimit) {
                        adjustCap.mutate({ dayId: day.id, capacityLimit: v });
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      toggleDay.mutate({ dayId: day.id, isOpen: !day.isOpen })
                    }
                  >
                    {day.isOpen ? 'Close' : 'Open'}
                  </Button>
                  {editMode && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteDay(day.id)}
                      disabled={deleteDay.isPending}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
              {day.students.length > 0 && (
                <>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {day.students.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1 text-sm"
                      >
                        {s.firstName} {s.lastName}
                        {editMode && (
                          <button
                            type="button"
                            className="text-red-600 hover:underline"
                            onClick={() =>
                              removeReg.mutate(s.id, {
                                onSuccess: (res) => notify(res.message),
                              })
                            }
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedDayForAttendance(day.id)}
                    >
                      Mark Attendance
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
          {data.days.length === 0 && (
            <p className="text-sm text-slate-500">No cleaning days yet. Create a weekly schedule.</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-semibold text-slate-900">All students</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Assigned day</th>
                <th className="pb-2 font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id} className="border-b border-slate-50">
                  <td className="py-2 font-medium">
                    {s.firstName} {s.lastName}
                  </td>
                  <td className="py-2 text-slate-600">{s.email}</td>
                  <td className="py-2">
                    {s.dayOfWeek ? `${s.dayOfWeek} ${s.cleaningDate}` : '—'}
                  </td>
                  <td className="py-2 text-amber-700">
                    {s.changeRequested ? s.requestedDayLabel ?? 'Pending' : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedDayForAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Mark Attendance</h3>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSelectedDayForAttendance(null)}
              >
                Close
              </Button>
            </div>
            {(() => {
              const day = data.days.find((d) => d.id === selectedDayForAttendance);
              if (!day) return null;
              const studentsWithAttendance = day.students.map((s) => ({
                ...s,
                attendanceStatus: 'pending' as const,
              }));
              return (
                <CleaningAttendance
                  dayId={day.id}
                  dayOfWeek={day.dayOfWeek}
                  cleaningDate={day.cleaningDate}
                  students={studentsWithAttendance}
                  onMarkAttendance={async (userId, status) => {
                    await markAttendance.mutateAsync({ userId, status });
                  }}
                />
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
