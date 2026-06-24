import { cn } from '../../../shared/lib/cn';
import { TaskStatus } from '../../../../entities/generation-task';

export function StatusBadge({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, { label: string; bg: string; text: string }> = {
    queued: { label: 'В очереди', bg: 'bg-[var(--c-bg-2)]', text: 'text-[var(--c-fg-mute)]' },
    running: { label: 'Идёт', bg: 'bg-[var(--c-accent-soft)]', text: 'text-[var(--c-accent-2)]' },
    done: { label: 'Готово', bg: 'bg-[rgba(16,185,129,0.13)]', text: 'text-[#34d399]' },
    failed: { label: 'Ошибка', bg: 'bg-[rgba(255,90,90,0.12)]', text: 'text-[#ff6b6b]' },
    canceled: { label: 'Отменено', bg: 'bg-[var(--c-bg-2)]', text: 'text-[var(--c-fg-low)]' },
  };

  const config = map[status];

  return (
    <div className={cn("flex items-center justify-center px-[10px] py-[5px] rounded-[8px] shrink-0", config.bg)}>
      <span className={cn("font-medium text-[12px] leading-normal whitespace-nowrap", config.text)}>
        {config.label}
      </span>
    </div>
  );
}
