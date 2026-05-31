// components/skeletons/DashboardSkeleton.tsx
import Skeleton from '@/components/ui/Skeleton';

export default function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <Skeleton width="200px" height="32px" className="mb-2" />
            <Skeleton width="300px" height="20px" />
          </div>
          <Skeleton width="40px" height="40px" variant="circular" />
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow">
              <Skeleton width="32px" height="32px" variant="circular" className="mb-3" />
              <Skeleton width="60%" height="28px" className="mb-2" />
              <Skeleton width="80%" height="16px" />
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <Skeleton width="150px" height="24px" className="mb-4" />
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <Skeleton width="48px" height="48px" variant="circular" />
                    <div className="flex-1">
                      <Skeleton width="70%" height="16px" className="mb-2" />
                      <Skeleton width="50%" height="12px" />
                    </div>
                    <Skeleton width="80px" height="32px" variant="rectangular" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <Skeleton width="120px" height="24px" className="mb-4" />
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} width="100%" height="40px" variant="rectangular" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}