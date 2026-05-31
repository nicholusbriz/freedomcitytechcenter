'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  attendanceStatus: 'pending' | 'present' | 'absent';
}

interface CleaningAttendanceProps {
  dayId: string;
  dayOfWeek: string;
  cleaningDate: string;
  students: Student[];
  onMarkAttendance: (userId: string, status: 'present' | 'absent') => Promise<void>;
}

export default function CleaningAttendance({
  dayOfWeek,
  cleaningDate,
  students,
  onMarkAttendance,
}: CleaningAttendanceProps) {
  const [marking, setMarking] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const handleMarkAttendance = async (userId: string, status: 'present' | 'absent') => {
    setMarking(userId);
    setMessage('');
    try {
      await onMarkAttendance(userId, status);
      setMessage(`Marked as ${status}`);
    } catch {
      setMessage('Failed to mark attendance');
    } finally {
      setMarking(null);
    }
  };

  const getStatusColor = (status: 'pending' | 'present' | 'absent') => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'absent':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const presentCount = students.filter((s) => s.attendanceStatus === 'present').length;
  const absentCount = students.filter((s) => s.attendanceStatus === 'absent').length;
  const pendingCount = students.filter((s) => s.attendanceStatus === 'pending').length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">
          {dayOfWeek} - {cleaningDate}
        </h3>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          <span className="text-slate-600">
            <span className="font-medium text-slate-900">{students.length}</span> total
          </span>
          <span className="text-green-600">
            <span className="font-medium">{presentCount}</span> present
          </span>
          <span className="text-red-600">
            <span className="font-medium">{absentCount}</span> absent
          </span>
          <span className="text-slate-500">
            <span className="font-medium">{pendingCount}</span> pending
          </span>
        </div>
      </div>

      {message && (
        <Alert variant={message.includes('Failed') ? 'error' : 'success'} className="mb-4">
          {message}
        </Alert>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="pb-2 font-medium">Student</th>
              <th className="pb-2 font-medium">Email</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-slate-50">
                <td className="py-3 font-medium text-slate-900">
                  {student.firstName} {student.lastName}
                </td>
                <td className="py-3 text-slate-600">{student.email}</td>
                <td className="py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${getStatusColor(
                      student.attendanceStatus
                    )}`}
                  >
                    {student.attendanceStatus}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant={student.attendanceStatus === 'present' ? 'primary' : 'secondary'}
                      onClick={() => handleMarkAttendance(student.id, 'present')}
                      disabled={marking === student.id}
                    >
                      Present
                    </Button>
                    <Button
                      size="sm"
                      variant={student.attendanceStatus === 'absent' ? 'primary' : 'secondary'}
                      onClick={() => handleMarkAttendance(student.id, 'absent')}
                      disabled={marking === student.id}
                    >
                      Absent
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No students registered for this day.</p>
        )}
      </div>
    </div>
  );
}
