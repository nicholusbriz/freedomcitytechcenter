import Skeleton from '@/components/ui/Skeleton';

export default function TutorDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <Skeleton width="150px" height="32px" />
        <Skeleton width="350px" height="16px" />
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg bg-white p-4 shadow-sm">
            <Skeleton width="60%" height="16px" className="mb-2" />
            <Skeleton width="40%" height="24px" />
          </div>
        ))}
      </div>

      {/* Assigned Users Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <Skeleton width="150px" height="24px" />
          <div className="flex gap-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} width="80px" height="32px" variant="rectangular" />
            ))}
          </div>
        </div>

        <div className="mt-4 max-w-sm">
          <Skeleton width="100px" height="16px" className="mb-2" />
          <Skeleton width="100%" height="40px" variant="rectangular" />
        </div>

        {/* Table Skeleton */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {[...Array(7)].map((_, i) => (
                  <th key={i} className="pb-2">
                    <Skeleton width="60px" height="16px" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-slate-100">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="py-3">
                      <Skeleton width={j === 0 ? '120px' : '60px'} height="16px" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
