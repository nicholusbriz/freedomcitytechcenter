import Skeleton from '@/components/ui/Skeleton';

export default function CleaningDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <Skeleton width="200px" height="32px" />
        <Skeleton width="300px" height="16px" />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg bg-white p-4 shadow-sm">
            <Skeleton width="60%" height="16px" className="mb-2" />
            <Skeleton width="40%" height="24px" />
          </div>
        ))}
      </div>

      {/* Create Week Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Skeleton width="180px" height="24px" className="mb-4" />
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Skeleton width="100px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
          <div>
            <Skeleton width="80px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
          <div>
            <Skeleton width="100px" height="16px" className="mb-2" />
            <Skeleton width="100%" height="40px" variant="rectangular" />
          </div>
        </div>
        <Skeleton width="120px" height="40px" variant="rectangular" className="mt-4" />
      </div>

      {/* Cleaning Days Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2">
                <Skeleton width="120px" height="20px" />
                <Skeleton width="100px" height="16px" />
              </div>
              <Skeleton width="60px" height="24px" variant="rectangular" />
            </div>
            <div className="space-y-2 mb-4">
              <Skeleton width="80%" height="14px" />
              <Skeleton width="70%" height="14px" />
            </div>
            <div className="space-y-2">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="flex items-center gap-2">
                  <Skeleton width="32px" height="32px" variant="circular" />
                  <Skeleton width="60%" height="14px" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
