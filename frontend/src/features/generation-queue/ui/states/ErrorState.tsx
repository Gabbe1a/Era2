import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 bg-[var(--c-bg-1)] border border-[var(--c-bg-2)] rounded-3xl">
      <div className="w-16 h-16 mb-4 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-[var(--c-fg)] font-medium text-lg">Ошибка загрузки</h3>
      <p className="text-[var(--c-fg-dim)] text-sm mt-1 mb-6 text-center max-w-sm">
        Не удалось загрузить очередь генераций. Пожалуйста, проверьте подключение и попробуйте снова.
      </p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-6 py-2.5 bg-[var(--c-bg-2)] hover:bg-[var(--c-bg-3)] text-[var(--c-fg)] rounded-xl transition-colors font-medium"
      >
        <RefreshCw className="w-4 h-4" />
        Повторить
      </button>
    </div>
  );
}
