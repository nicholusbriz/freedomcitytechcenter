import Skeleton from '@/components/ui/Skeleton';

export default function SettingsSkeleton() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Skeleton width="200px" height="32px" className="mb-2" />
        <Skeleton width="350px" height="16px" />
      </div>

      {/* Profile Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="200px" height="24px" className="mb-4" />
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Skeleton width="100px" height="16px" className="mb-2" />
              <Skeleton width="100%" height="40px" variant="rectangular" />
            </div>
            <div>
              <Skeleton width="100px" height="16px" className="mb-2" />
              <Skeleton width="100%" height="40px" variant="rectangular" />
            </div>
          </div>
          <div>
            <Skeleton width="120px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
          <div>
            <Skeleton width="60px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="100px" variant="rectangular" />
          </div>
          <div className="flex justify-end">
            <Skeleton width="120px" height="40px" variant="rectangular" />
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="200px" height="24px" className="mb-4" />
        <div className="space-y-3">
          <div>
            <Skeleton width="60px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
          <div>
            <Skeleton width="50px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="220px" height="24px" className="mb-4" />
        <Skeleton width="80%" height="16px" className="mb-4" />
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <div className="flex-1 space-y-2">
                <Skeleton width="70%" height="16px" />
                <Skeleton width="90%" height="14px" />
              </div>
              <Skeleton width="80px" height="20px" />
            </div>
          ))}
        </div>
      </div>

      {/* Internship */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="120px" height="24px" className="mb-4" />
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton width="20px" height="20px" variant="circular" />
            <Skeleton width="70%" height="16px" />
          </div>
          <div className="space-y-3 pl-7">
            <Skeleton width="100px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
            <Skeleton width="100px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
        </div>
      </div>

      {/* Courses */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="100px" height="24px" className="mb-4" />
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="flex-1 space-y-2">
                <Skeleton width="100px" height="16px" className="mb-2" />
                <Skeleton width="100%" height="40px" variant="rectangular" />
              </div>
              <div className="w-32 space-y-2">
                <Skeleton width="60px" height="16px" className="mb-2" />
                <Skeleton width="100%" height="40px" variant="rectangular" />
              </div>
              <Skeleton width="80px" height="40px" variant="rectangular" className="mt-6" />
            </div>
          ))}
        </div>
        <Skeleton width="100px" height="40px" variant="rectangular" className="mt-3" />
      </div>

      {/* Religion */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="150px" height="24px" className="mb-4" />
        <div className="flex items-center gap-3">
          <Skeleton width="20px" height="20px" variant="circular" />
          <Skeleton width="80%" height="16px" />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Skeleton width="180px" height="40px" variant="rectangular" />
      </div>
    </div>
  );
}
