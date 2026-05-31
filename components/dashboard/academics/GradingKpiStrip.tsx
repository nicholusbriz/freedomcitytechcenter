interface GradingKpiStripProps {
  total: number;
  noSubmission: number;
  needsGrading: number;
  complete: number;
}

export default function GradingKpiStrip({
  total,
  noSubmission,
  needsGrading,
  complete,
}: GradingKpiStripProps) {
  const items = [
    { label: 'Assigned', value: total, className: 'text-slate-900' },
    { label: 'No submission', value: noSubmission, className: 'text-amber-700' },
    { label: 'Needs grading', value: needsGrading, className: 'text-primary-700' },
    { label: 'Complete', value: complete, className: 'text-green-700' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center"
        >
          <p className={`text-2xl font-bold ${item.className}`}>{item.value}</p>
          <p className="text-xs text-slate-500">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
