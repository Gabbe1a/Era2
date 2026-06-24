import { useEffect, useRef } from 'react';
import { useQueueStore } from './store';

const MAX_CONCURRENT = 2;
const TICK_RATE = 1000; // 1 second

export const useQueueEngine = () => {
  const tasks = useQueueStore((state) => state.tasks);
  const updateTask = useQueueStore((state) => state.updateTask);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Process queue periodically
    timerRef.current = setInterval(() => {
      // Get current state from store directly to avoid stale closures in setInterval if not careful,
      // but since we read from useQueueStore.getState(), it's safe.
      const currentTasks = useQueueStore.getState().tasks;
      
      const runningTasks = currentTasks.filter(t => t.status === 'running');
      const queuedTasks = currentTasks.filter(t => t.status === 'queued');

      // 1. Start new tasks if we have capacity
      let availableSlots = MAX_CONCURRENT - runningTasks.length;
      
      if (availableSlots > 0 && queuedTasks.length > 0) {
        // Sort queued tasks by createdAt ascending (oldest first)
        const tasksToStart = [...queuedTasks]
          .sort((a, b) => a.createdAt - b.createdAt)
          .slice(0, availableSlots);
          
        tasksToStart.forEach(task => {
          updateTask(task.id, { status: 'running', progress: 0 });
        });
      }

      // 2. Progress currently running tasks
      // Re-fetch running tasks in case we just started some
      const activeTasks = useQueueStore.getState().tasks.filter(t => t.status === 'running');
      
      activeTasks.forEach(task => {
        const previousProgress = task.progress;
        // Emulate random progress step (2% to 15%)
        const progressStep = Math.floor(Math.random() * 14) + 2;
        let newProgress = task.progress + progressStep;
        
        // Emulate exactly 15% overall chance to fail per task, checked once when crossing 50% progress
        if (previousProgress <= 50 && newProgress > 50 && Math.random() < 0.15) {
          updateTask(task.id, { 
            status: 'failed', 
            error: 'Внутренняя ошибка сервера генерации' 
          });
          return;
        }

        if (newProgress >= 100) {
          newProgress = 100;
          updateTask(task.id, { status: 'done', progress: newProgress });
        } else {
          updateTask(task.id, { progress: newProgress });
        }
      });
      
    }, TICK_RATE);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [updateTask]); // Only depends on stable updateTask
};
