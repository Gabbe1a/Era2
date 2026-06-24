import { useQueueStore } from '../model/store';
import { cn } from '../../../shared/lib/cn';

export function QueueStats() {
  const tasks = useQueueStore(state => state.tasks);

  const queued = tasks.filter(t => t.status === 'queued').length;
  const running = tasks.filter(t => t.status === 'running').length;
  const done = tasks.filter(t => t.status === 'done').length;
  const failed = tasks.filter(t => t.status === 'failed' || t.status === 'canceled').length;

  const statBoxes = [
    { label: 'В очереди', value: queued, color: 'text-[var(--c-fg)]', bg: 'bg-[var(--c-bg-2)]' },
    { label: 'Идёт', value: running, color: 'text-[var(--c-accent)]', bg: 'bg-[var(--c-bg-2)]' },
    { label: 'Готово', value: done, color: 'text-green-500', bg: 'bg-[var(--c-bg-2)]' },
    { label: 'Ошибка', value: failed, color: 'text-red-500', bg: 'bg-[var(--c-bg-2)]' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {statBoxes.map((stat, i) => (
        <div key={i} className={cn("rounded-2xl p-4 flex flex-col justify-center", stat.bg)}>
          <span className="text-[var(--c-fg-dim)] text-sm mb-1">{stat.label}</span>
          <span className={cn("text-3xl font-semibold", stat.color)}>{stat.value}</span>
        </div>
      ))}
    </div>
  );
}
