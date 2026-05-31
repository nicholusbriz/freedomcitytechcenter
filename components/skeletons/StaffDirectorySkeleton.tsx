import Skeleton from '@/components/ui/Skeleton';

export default function StaffDirectorySkeleton() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <Skeleton width="180px" height="28px" className="mb-2" />
      <Skeleton width="80%" height="16px" className="mb-6" />

      {/* Administrators Section */}
      <div className="mb-6">
        <Skeleton width="150px" height="20px" className="mb-3" />
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-start gap-4 rounded-xl bg-slate-50 p-4">
              <Skeleton width="48px" height="48px" variant="circular" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton width="60%" height="18px" />
                  <Skeleton width="80px" height="20px" />
                </div>
                <Skeleton width="70%" height="14px" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tutors Section */}
      <div>
        <Skeleton width="80px" height="20px" className="mb-3" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-start gap-4 rounded-xl bg-slate-50 p-4">
              <Skeleton width="48px" height="48px" variant="circular" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton width="55%" height="18px" />
                  <Skeleton width="70px" height="20px" />
                </div>
                <Skeleton width="65%" height="14px" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
