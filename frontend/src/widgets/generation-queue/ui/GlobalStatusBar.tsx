import { useState } from 'react';
import { useQueueStore } from '../../../features/generation-queue';
import { Loader2, ArrowRight, ChevronUp } from 'lucide-react';
import { cn } from '../../../shared/lib/cn';
import { motion, AnimatePresence } from 'framer-motion';

export function GlobalStatusBar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const tasks = useQueueStore(state => state.tasks);
  
  const activeTasks = tasks.filter(t => t.status === 'running' || t.status === 'queued');
  if (activeTasks.length === 0) return null;

  const runningTasks = activeTasks.filter(t => t.status === 'running');
  
  // Calculate average progress of running tasks, or 0 if none running but some queued
  const avgProgress = runningTasks.length > 0
    ? Math.round(runningTasks.reduce((acc, t) => acc + t.progress, 0) / runningTasks.length)
    : 0;

  return (
    <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50 animate-in slide-in-from-bottom-8 fade-in duration-300">
      <motion.div 
        layout
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-[var(--c-bg-1)] border border-[var(--c-bg-2)] shadow-xl shadow-black/20 rounded-2xl p-4 w-[calc(100vw-3rem)] md:w-80 flex flex-col gap-3 cursor-pointer overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-[var(--c-accent)] animate-spin" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-[var(--c-fg)]">
                Генерации идут
              </span>
              <AnimatePresence>
                {!isExpanded && (
                  <motion.span 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-[var(--c-fg-dim)]"
                  >
                    Активно: {activeTasks.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--c-accent)]">{avgProgress}%</span>
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronUp className="w-4 h-4 text-[var(--c-fg-dim)]" />
            </motion.div>
          </div>
        </div>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col gap-3"
            >
              <div className="text-xs text-[var(--c-fg-dim)]">
                Всего активно: {activeTasks.length} {activeTasks.length === 1 ? 'задача' : activeTasks.length < 5 ? 'задачи' : 'задач'}
              </div>

              <div className="w-full bg-[var(--c-bg-3)] rounded-full h-1.5 overflow-hidden">
                <div 
                  className="h-full bg-[var(--c-accent)] transition-all duration-500 ease-out"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>

              <a 
                href="/queue"
                onClick={(e) => e.stopPropagation()} // Prevent collapse when clicking the link
                className="mt-1 flex items-center justify-between px-3 py-2 bg-[var(--c-bg-2)] hover:bg-[var(--c-bg-3)] rounded-xl transition-colors text-sm font-medium text-[var(--c-fg)] group"
              >
                Открыть очередь
                <ArrowRight className="w-4 h-4 text-[var(--c-fg-dim)] group-hover:text-[var(--c-fg)] transition-colors" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
