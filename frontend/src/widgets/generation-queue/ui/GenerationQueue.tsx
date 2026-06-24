import { useState, useMemo, useEffect, useRef } from 'react';
import { useQueueStore, useQueueEngine } from '../../../features/generation-queue';
import { QueueStats } from '../../../features/generation-queue/ui/QueueStats';
import { QueueToolbar, FilterStatus, SortOrder, TypeFilter } from '../../../features/generation-queue/ui/QueueToolbar';
import { TaskRow } from '../../../features/generation-queue/ui/TaskRow';
import { TaskCard } from '../../../features/generation-queue/ui/TaskCard';
import { LoadingState } from '../../../features/generation-queue/ui/states/LoadingState';
import { ErrorState } from '../../../features/generation-queue/ui/states/ErrorState';
import { useDebounce } from '../../../shared/lib/useDebounce';
import { useTheme } from '../../../shared/lib/useTheme';
import { Trash2, Plus, Sun, Moon } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useVirtualizer } from '@tanstack/react-virtual';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';

export function GenerationQueue() {
  useQueueEngine(); // Initialize engine here
  
  const tasks = useQueueStore(state => state.tasks);
  const clearCompleted = useQueueStore(state => state.clearCompleted);
  const addTask = useQueueStore(state => state.addTask);
  const restoreTasks = useQueueStore(state => state.restoreTasks);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sort, setSort] = useState<SortOrder>('newest');
  const { theme, toggleTheme } = useTheme();

  const simulateLoading = () => {
    setIsInitialLoading(true);
    setIsError(false);
    setTimeout(() => {
      // 10% chance to fail
      if (Math.random() < 0.1) {
        setIsError(true);
      }
      setIsInitialLoading(false);
    }, 600);
  };

  useEffect(() => {
    simulateLoading();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Filter by status
    if (filter !== 'all') {
      result = result.filter(t => {
        if (filter === 'failed') return t.status === 'failed' || t.status === 'canceled';
        return t.status === filter;
      });
    }

    // Filter by type
    if (typeFilter !== 'all') {
      result = result.filter(t => t.type === typeFilter);
    }

    // Search
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(t => t.prompt.toLowerCase().includes(q));
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sort === 'newest') return b.createdAt - a.createdAt;
      if (sort === 'oldest') return a.createdAt - b.createdAt;
      
      if (sort === 'status') {
        const weight = { running: 1, queued: 2, done: 3, failed: 4, canceled: 5 };
        const wA = weight[a.status] || 99;
        const wB = weight[b.status] || 99;
        if (wA !== wB) return wA - wB;
        return b.createdAt - a.createdAt;
      }
      
      if (sort === 'progress') {
        const getProgress = (t: typeof a) => {
          if (t.status === 'done') return 100;
          if (t.status === 'running') return t.progress || 0;
          return 0;
        };
        const pA = getProgress(a);
        const pB = getProgress(b);
        if (pA !== pB) return pB - pA; // Descending
        return b.createdAt - a.createdAt;
      }

      return 0;
    });

    return result;
  }, [tasks, debouncedSearch, filter, typeFilter, sort]);

  const desktopParentRef = useRef<HTMLDivElement>(null);
  const desktopVirtualizer = useVirtualizer({
    count: filteredTasks.length,
    getScrollElement: () => desktopParentRef.current,
    estimateSize: () => 76,
    overscan: 5,
  });

  const mobileParentRef = useRef<HTMLDivElement>(null);
  const mobileVirtualizer = useVirtualizer({
    count: filteredTasks.length,
    getScrollElement: () => mobileParentRef.current,
    estimateSize: () => 140,
    overscan: 5,
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = filteredTasks.findIndex(t => t.id === active.id);
      const newIndex = filteredTasks.findIndex(t => t.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newTasks = [...filteredTasks];
        const [movedTask] = newTasks.splice(oldIndex, 1);
        newTasks.splice(newIndex, 0, movedTask);

        const prevTask = newTasks[newIndex - 1];
        const nextTask = newTasks[newIndex + 1];

        let newCreatedAt = movedTask.createdAt;

        if (sort === 'newest') {
          if (prevTask && nextTask) {
            newCreatedAt = (prevTask.createdAt + nextTask.createdAt) / 2;
          } else if (prevTask) {
            newCreatedAt = prevTask.createdAt - 1000;
          } else if (nextTask) {
            newCreatedAt = nextTask.createdAt + 1000;
          }
        } else if (sort === 'oldest') {
          if (prevTask && nextTask) {
            newCreatedAt = (prevTask.createdAt + nextTask.createdAt) / 2;
          } else if (prevTask) {
            newCreatedAt = prevTask.createdAt + 1000;
          } else if (nextTask) {
            newCreatedAt = nextTask.createdAt - 1000;
          }
        }

        useQueueStore.getState().updateTask(active.id as string, { createdAt: newCreatedAt });
      }
    }
  };

  const generateRandomTask = () => {
    const types: ('text' | 'image' | 'video' | 'audio')[] = ['text', 'image', 'video', 'audio'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const prompts = [
      'Киберпанк город будущего, неоновые огни, дождь, 8k',
      'Симфония космических китов в открытом космосе',
      'Написать статью про квантовые вычисления',
      'Лоу-фай хип хоп бит для учебы и работы',
      'Портрет кота в костюме космонавта, гиперреализм'
    ];
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

    addTask({
      type: randomType,
      prompt: randomPrompt,
      credits: Math.floor(Math.random() * 50) + 10,
      model: randomType === 'image' ? 'Midjourney V6' : randomType === 'video' ? 'Sora' : randomType === 'audio' ? 'Suno v3' : 'GPT-4o',
      durationEstimateStr: randomType === 'video' ? '2 мин' : randomType === 'audio' ? '1.5 мин' : '15 сек',
    });
  };

  const handleClearCompleted = () => {
    const completedTasks = tasks.filter(t => t.status === 'done' || t.status === 'canceled' || t.status === 'failed');
    if (completedTasks.length === 0) return;

    clearCompleted();
    
    toast(`Удалено ${completedTasks.length} задач`, {
      action: {
        label: 'Отменить',
        onClick: () => restoreTasks(completedTasks)
      }
    });
  };



  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--c-fg)]">Очередь генераций</h1>
          <p className="text-[var(--c-fg-dim)] mt-1">Следите за прогрессом и управляйте задачами</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center p-2 bg-[var(--c-bg-2)] hover:bg-[var(--c-bg-3)] text-[var(--c-fg)] rounded-xl transition-colors"
            title={theme === 'dark' ? 'Включить светлую тему' : 'Включить темную тему'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={generateRandomTask}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--c-accent)] hover:opacity-90 text-white rounded-xl transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Тестовая задача</span>
            <span className="sm:hidden">Тест</span>
          </button>
          <button
            onClick={handleClearCompleted}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--c-bg-2)] hover:bg-[var(--c-bg-3)] text-[var(--c-fg)] rounded-xl transition-colors font-medium text-sm"
          >
            <Trash2 className="w-4 h-4 text-[var(--c-fg-dim)]" />
            <span className="hidden sm:inline">Очистить готовые</span>
          </button>
        </div>
      </div>

      <QueueStats />
      
      <QueueToolbar 
        search={search} setSearch={setSearch}
        filter={filter} setFilter={setFilter}
        sort={sort} setSort={setSort}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
      />

      {/* Task List */}
      {isInitialLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={simulateLoading} />
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--c-bg-1)] border border-[var(--c-bg-2)] rounded-3xl">
          <div className="w-16 h-16 mb-4 rounded-2xl bg-[var(--c-bg-2)] flex items-center justify-center">
            <Trash2 className="w-8 h-8 text-[var(--c-fg-dim)] opacity-50" />
          </div>
          <h3 className="text-[var(--c-fg)] font-medium text-lg">Нет задач</h3>
          <p className="text-[var(--c-fg-dim)] text-sm mt-1">Измените фильтры или добавьте новую генерацию</p>
        </div>
      ) : (
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="bg-[var(--c-bg-1)] border border-[var(--c-bg-2)] rounded-3xl overflow-hidden shadow-sm">
            {/* Desktop Table Header */}
          <div className="hidden md:flex items-center gap-4 py-3 px-6 bg-[var(--c-bg-2)]/50 border-b border-[var(--c-bg-2)] text-xs font-medium text-[var(--c-fg-dim)] uppercase tracking-wider">
            <div className="flex-1">Задача</div>
            <div className="w-40 shrink-0 hidden lg:block">Инфо</div>
            <div className="w-24 shrink-0">Стоимость</div>
            <div className="w-48 shrink-0">Статус</div>
            <div className="w-32 shrink-0 text-right">Действия</div>
          </div>
          
          <div 
            ref={desktopParentRef}
            className="divide-y divide-[var(--c-bg-2)] hidden md:block max-h-[600px] overflow-auto hide-scrollbar"
          >
            <div
              style={{
                height: `${desktopVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              <SortableContext items={filteredTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                <AnimatePresence initial={false}>
                  {desktopVirtualizer.getVirtualItems().map((virtualItem) => {
                    const task = filteredTasks[virtualItem.index];
                    return (
                      <div
                        key={task.id}
                        data-index={virtualItem.index}
                        ref={desktopVirtualizer.measureElement}
                        style={{
                          position: 'absolute',
                          top: `${virtualItem.start}px`,
                          left: 0,
                          width: '100%',
                        }}
                      >
                        <TaskRow task={task} />
                      </div>
                    );
                  })}
                </AnimatePresence>
              </SortableContext>
            </div>
          </div>

          <div 
            ref={mobileParentRef}
            className="md:hidden p-4 bg-[var(--c-bg-0)] max-h-[600px] overflow-auto hide-scrollbar"
          >
            <div
              style={{
                height: `${mobileVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              <SortableContext items={filteredTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                <AnimatePresence initial={false}>
                  {mobileVirtualizer.getVirtualItems().map((virtualItem) => {
                    const task = filteredTasks[virtualItem.index];
                    return (
                      <div
                        key={task.id}
                        data-index={virtualItem.index}
                        ref={mobileVirtualizer.measureElement}
                        style={{
                          position: 'absolute',
                          top: `${virtualItem.start}px`,
                          left: 0,
                          width: '100%',
                          paddingBottom: '16px'
                        }}
                      >
                        <TaskCard task={task} />
                      </div>
                    );
                  })}
                </AnimatePresence>
              </SortableContext>
            </div>
          </div>
        </div>
        </DndContext>
      )}
    </div>
  );
}
