import { cn } from '../../../../shared/lib/cn';

export function LoadingState() {
  return (
    <div className="bg-[var(--c-bg-1)] border border-[var(--c-bg-2)] rounded-[24px] overflow-hidden shadow-sm animate-pulse">
      {/* Desktop Table Header Skeleton */}
      <div className="hidden md:flex items-center gap-4 py-4 px-6 bg-[var(--c-bg-2)]/30 border-b border-[var(--c-line)]">
        <div className="h-4 bg-[var(--c-bg-3)] rounded w-16" />
        <div className="flex-1" />
      </div>
      
      {/* Skeleton Rows (Desktop) */}
      <div className="divide-y divide-[var(--c-line)] hidden md:block">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-[16px] py-[12px] px-[24px]">
            <div className="w-[48px] h-[48px] rounded-[12px] bg-[var(--c-bg-3)] shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 bg-[var(--c-bg-3)] rounded w-3/4" />
              <div className="h-3 bg-[var(--c-bg-3)] rounded w-1/4" />
            </div>
            <div className="w-[100px] h-6 bg-[var(--c-bg-3)] rounded-[999px]" />
            <div className="w-[180px] h-6 bg-[var(--c-bg-3)] rounded-[999px]" />
            <div className="w-[100px] h-10 bg-[var(--c-bg-3)] rounded-[12px]" />
          </div>
        ))}
      </div>

      {/* Skeleton Cards (Mobile) */}
      <div className="md:hidden p-4 bg-[var(--c-bg-0)] flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-[var(--c-bg-1)] border border-[var(--c-line)] rounded-[16px] p-4 flex flex-col gap-4">
            <div className="flex gap-[16px] items-start w-full">
              <div className="w-[56px] h-[56px] rounded-[12px] bg-[var(--c-bg-3)] shrink-0" />
              <div className="flex-1 flex flex-col gap-2 mt-1">
                <div className="h-4 bg-[var(--c-bg-3)] rounded w-full" />
                <div className="h-4 bg-[var(--c-bg-3)] rounded w-2/3" />
                <div className="h-5 bg-[var(--c-bg-3)] rounded-[999px] w-1/3 mt-1" />
              </div>
            </div>
            <div className="h-[5px] bg-[var(--c-bg-3)] rounded-[999px] w-full" />
            <div className="flex justify-between items-center pt-1">
              <div className="h-6 bg-[var(--c-bg-3)] rounded-[999px] w-24" />
              <div className="h-3 bg-[var(--c-bg-3)] rounded w-20" />
            </div>
            <div className="flex gap-[8px] w-full mt-1">
              <div className="h-[40px] bg-[var(--c-bg-3)] rounded-[12px] flex-1" />
              <div className="h-[40px] bg-[var(--c-bg-3)] rounded-[12px] flex-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
