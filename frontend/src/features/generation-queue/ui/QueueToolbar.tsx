import { Search, ArrowUpDown, Filter } from 'lucide-react';
import { cn } from '../../../shared/lib/cn';

export type SortOrder = 'newest' | 'oldest' | 'status' | 'progress';
export type FilterStatus = 'all' | 'queued' | 'running' | 'done' | 'failed';
export type TypeFilter = 'all' | 'text' | 'image' | 'video' | 'audio';

interface QueueToolbarProps {
  search: string;
  setSearch: (val: string) => void;
  filter: FilterStatus;
  setFilter: (val: FilterStatus) => void;
  sort: SortOrder;
  setSort: (val: SortOrder) => void;
  typeFilter: TypeFilter;
  setTypeFilter: (val: TypeFilter) => void;
}

export function QueueToolbar({ 
  search, setSearch, 
  filter, setFilter, 
  sort, setSort,
  typeFilter, setTypeFilter 
}: QueueToolbarProps) {
  const chips: { label: string; value: FilterStatus }[] = [
    { label: 'Все', value: 'all' },
    { label: 'В очереди', value: 'queued' },
    { label: 'Идёт', value: 'running' },
    { label: 'Готово', value: 'done' },
    { label: 'Ошибка', value: 'failed' },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-6">
      <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar">
        {chips.map((chip) => (
          <button
            key={chip.value}
            onClick={() => setFilter(chip.value)}
            className={cn(
              "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors",
              filter === chip.value
                ? "bg-[var(--c-accent)] text-white"
                : "bg-[var(--c-bg-2)] text-[var(--c-fg-dim)] hover:text-[var(--c-fg)]"
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto flex-wrap sm:flex-nowrap">
        <div className="relative flex-1 md:w-64 min-w-[150px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--c-fg-dim)]" />
          <input
            type="text"
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--c-bg-2)] text-[var(--c-fg)] placeholder-[var(--c-fg-dim)] rounded-xl pl-10 pr-4 py-2 outline-none focus:ring-1 focus:ring-[var(--c-accent)] transition-all"
          />
        </div>
        
        <div className="relative flex items-center bg-[var(--c-bg-2)] rounded-xl px-3 py-2 border border-transparent focus-within:ring-1 focus-within:ring-[var(--c-accent)]">
          <Filter className="w-4 h-4 text-[var(--c-fg-dim)] mr-2" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="bg-transparent text-[var(--c-fg)] text-sm outline-none appearance-none cursor-pointer pr-4"
          >
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="all">Все типы</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="text">Текст</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="image">Изображение</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="video">Видео</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="audio">Аудио</option>
          </select>
        </div>

        <div className="relative flex items-center bg-[var(--c-bg-2)] rounded-xl px-3 py-2 border border-transparent focus-within:ring-1 focus-within:ring-[var(--c-accent)]">
          <ArrowUpDown className="w-4 h-4 text-[var(--c-fg-dim)] mr-2" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className="bg-transparent text-[var(--c-fg)] text-sm outline-none appearance-none cursor-pointer pr-4"
          >
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="newest">Сначала новые</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="oldest">Сначала старые</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="status">По статусу</option>
            <option className="bg-[var(--c-bg-2)] text-[var(--c-fg)]" value="progress">По прогрессу</option>
          </select>
        </div>
      </div>
    </div>
  );
}
