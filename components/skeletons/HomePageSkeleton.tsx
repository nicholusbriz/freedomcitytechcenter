import Skeleton from '@/components/ui/Skeleton';

export default function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Skeleton width={160} height={40} variant="rectangular" className="bg-slate-800" />
        <div className="flex gap-2">
          <Skeleton width={72} height={36} variant="rectangular" className="bg-slate-800" />
          <Skeleton width={96} height={36} variant="rectangular" className="bg-slate-800" />
        </div>
      </div>
      <div className="mx-auto mt-16 max-w-2xl space-y-4 text-center">
        <Skeleton width="60%" height={28} variant="rectangular" className="mx-auto bg-slate-800" />
        <Skeleton width="90%" height={48} variant="rectangular" className="mx-auto bg-slate-800" />
        <Skeleton width="75%" height={20} variant="rectangular" className="mx-auto bg-slate-800" />
        <div className="flex justify-center gap-3 pt-4">
          <Skeleton width={160} height={48} variant="rectangular" className="bg-slate-800" />
          <Skeleton width={120} height={48} variant="rectangular" className="bg-slate-800" />
        </div>
      </div>
      <div className="mx-auto mt-16 grid max-w-6xl gap-5 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={160} variant="rectangular" className="bg-slate-800/80" />
        ))}
      </div>
    </div>
  );
}
