import { cn } from '../../../shared/lib/cn';

interface ProgressBarProps {
  progress: number;
  className?: string;
  status?: 'running' | 'failed' | 'done' | 'queued' | 'canceled';
}

export function ProgressBar({ progress, className, status = 'running' }: ProgressBarProps) {
  let colorClass = 'bg-[var(--c-accent)]';
  if (status === 'failed' || status === 'canceled') colorClass = 'bg-red-500';
  if (status === 'done') colorClass = 'bg-green-500';

  return (
    <div className={cn("w-full bg-[var(--c-bg-3)] rounded-full h-1.5 overflow-hidden", className)}>
      <div 
        className={cn("h-full transition-all duration-300 ease-out", colorClass)}
        style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
      />
    </div>
  );
}
