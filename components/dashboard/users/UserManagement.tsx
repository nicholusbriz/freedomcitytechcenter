'use client';

import { useAuth } from '@/contexts/AuthContext';
import { getUserId } from '@/lib/types/user';
import TableSkeleton from '@/components/skeletons/TableSkeleton';
import { useAllUsers, useUpdateUserRole, useDeleteUser } from '@/lib/hooks/useUsers';
import type { User } from '@/lib/types/user';

export default function UserManagement() {
  const { user, isAdmin } = useAuth();
  const { data: usersData, isLoading } = useAllUsers(isAdmin);
  const updateRoleMutation = useUpdateUserRole();
  const deleteUserMutation = useDeleteUser();

  const users = usersData?.users ?? [];
  const currentUserId = user ? getUserId(user) : '';

  const updateRole = async (userId: string, newRole: string) => {
    if (!confirm(`Change user role to ${newRole}?`)) return;
    try {
      await updateRoleMutation.mutateAsync({ userId, role: newRole });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update role');
    }
  };

  const deleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Permanently delete ${userName}? This cannot be undone.`)) return;
    try {
      await deleteUserMutation.mutateAsync(userId);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to delete user');
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Users</h2>
      </div>
      {isLoading ? (
        <div className="p-4">
          <TableSkeleton />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u: User) => {
                const userId = getUserId(u);
                return (
                  <tr key={userId} className="text-sm">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {userId === currentUserId && (
                        <span className="text-xs text-slate-400">You</span>
                      )}
                      {u.role === 'super_admin' && userId !== currentUserId && (
                        <span className="text-xs text-amber-600">Protected</span>
                      )}
                      {userId !== currentUserId && u.role !== 'super_admin' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={u.role}
                            onChange={(e) => updateRole(userId, e.target.value)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                          >
                            <option value="user">User</option>
                            <option value="tutor">Tutor</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteUser(userId, `${u.firstName} ${u.lastName}`)}
                            className="text-sm font-medium text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
