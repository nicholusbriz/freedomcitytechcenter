'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications, useMarkNotificationsRead } from '@/lib/hooks/useNotifications';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

type NotificationRecord = {
  _id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

export default function NotificationCenter() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const { data: notificationsData, isLoading } = useNotifications();
  const markMutation = useMarkNotificationsRead();

  const handleMarkAllRead = () => {
    markMutation.mutate({ markAll: true });
  };

  const handleMarkRead = (notificationId: string) => {
    markMutation.mutate({ notificationId });
  };

  if (!user) return null;

  const unreadCount = notificationsData?.unreadCount || 0;
  const notifications = notificationsData?.notifications || [];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Notifications">
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-8 text-center text-slate-500">
              <p>No notifications yet</p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                </p>
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAllRead}
                    disabled={markMutation.isPending}
                  >
                    Mark all read
                  </Button>
                )}
              </div>
              <div className="space-y-3">
                {notifications.map((notification: NotificationRecord) => (
                  <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onMarkRead={handleMarkRead}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}

function NotificationItem({
  notification,
  onMarkRead,
}: {
  notification: NotificationRecord;
  onMarkRead: (id: string) => void;
}) {
  const typeIcons = {
    grade_update: '📊',
    cleaning_reminder: '🧹',
    announcement: '📢',
    system: '⚙️',
    deadline: '⏰',
  };

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${notification.read ? 'border-slate-200 bg-slate-50' : 'border-blue-200 bg-blue-50'
        }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{typeIcons[notification.type as keyof typeof typeIcons]}</span>
          <h4 className="font-semibold text-slate-900">{notification.title}</h4>
        </div>
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification._id)}
            className="text-xs text-blue-600 hover:text-blue-800"
          >
            Mark read
          </button>
        )}
      </div>
      <p className="text-sm text-slate-600">{notification.message}</p>
      <p className="mt-2 text-xs text-slate-400">
        {new Date(notification.createdAt).toLocaleString()}
      </p>
    </div>
  );
}
