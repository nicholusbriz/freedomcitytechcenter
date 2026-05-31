import Skeleton from '@/components/ui/Skeleton';

export default function ProfileSkeleton() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Skeleton width="200px" height="32px" className="mb-2" />
        <Skeleton width="300px" height="16px" />
      </div>

      {/* Basic Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="200px" height="24px" className="mb-4" />
        <div className="flex items-center gap-4 mb-4">
          <Skeleton width="80px" height="80px" variant="circular" />
          <div className="flex-1 space-y-2">
            <Skeleton width="60%" height="20px" />
            <Skeleton width="80%" height="16px" />
            <Skeleton width="70%" height="16px" />
          </div>
        </div>
        <Skeleton width="100%" height="80px" className="rounded-lg" />
      </div>

      {/* Courses */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="150px" height="24px" className="mb-4" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
              <div className="flex-1 space-y-2">
                <Skeleton width="70%" height="16px" />
                <Skeleton width="50%" height="14px" />
              </div>
              <Skeleton width="60px" height="20px" />
            </div>
          ))}
        </div>
      </div>

      {/* Cleaning Day */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="180px" height="24px" className="mb-4" />
        <div className="rounded-lg bg-green-50 px-4 py-3">
          <Skeleton width="60%" height="18px" />
        </div>
      </div>

      {/* Internship */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <Skeleton width="150px" height="24px" className="mb-4" />
        <div className="space-y-3">
          <Skeleton width="100%" height="40px" variant="rectangular" />
          <Skeleton width="100%" height="40px" />
          <Skeleton width="100%" height="40px" />
        </div>
      </div>

      {/* Assigned Tutor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Skeleton width="180px" height="24px" className="mb-4" />
        <div className="space-y-2">
          <Skeleton width="70%" height="20px" />
          <Skeleton width="80%" height="16px" />
        </div>
      </div>
    </div>
  );
}
