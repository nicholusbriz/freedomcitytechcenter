import { cn } from '@/lib/utils';

type AlertVariant = 'error' | 'success' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}

const styles: Record<AlertVariant, string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-primary-200 bg-primary-50 text-primary-800',
};

export default function Alert({ variant = 'error', children, className }: AlertProps) {
  return (
    <div
      className={cn('rounded-xl border px-4 py-3 text-sm', styles[variant], className)}
      role="alert"
    >
      {children}
    </div>
  );
}
