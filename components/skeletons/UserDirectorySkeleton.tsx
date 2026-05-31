import Skeleton from '@/components/ui/Skeleton';

export default function UserDirectorySkeleton() {
  return (
    <div className="space-y-4">
      {/* Search Input Skeleton */}
      <div>
        <Skeleton width="100px" height="16px" className="mb-2" />
        <Skeleton width="100%" height="40px" variant="rectangular" />
      </div>

      {/* User List Skeleton */}
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4">
            <Skeleton width="48px" height="48px" variant="circular" />
            <div className="flex-1 space-y-2">
              <Skeleton width="60%" height="18px" />
              <Skeleton width="80%" height="14px" />
            </div>
            <Skeleton width="100px" height="32px" variant="rectangular" />
          </div>
        ))}
      </div>
    </div>
  );
}
