import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GenerationTask } from '../../../entities/generation-task';
import { seedTasks } from '../../../entities/generation-task';

export interface QueueState {
  tasks: GenerationTask[];
  addTask: (task: Omit<GenerationTask, 'id' | 'status' | 'progress' | 'createdAt'>) => void;
  removeTask: (id: string) => void;
  cancelTask: (id: string) => void;
  retryTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<GenerationTask>) => void;
  restoreTask: (task: GenerationTask) => void;
  restoreTasks: (tasks: GenerationTask[]) => void;
  clearCompleted: () => void;
  clearAll: () => void;
  reorderTasks: (activeId: string, overId: string) => void;
}

export const useQueueStore = create<QueueState>()(
  persist(
    (set) => ({
      tasks: seedTasks,
      addTask: (taskData) => set((state) => {
        const newTask: GenerationTask = {
          ...taskData,
          id: `t-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status: 'queued',
          progress: 0,
          createdAt: Date.now(),
        };
        return { tasks: [newTask, ...state.tasks] };
      }),
      removeTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),
      cancelTask: (id) => set((state) => ({
        tasks: state.tasks.map(t => 
          t.id === id && (t.status === 'queued' || t.status === 'running')
            ? { ...t, status: 'canceled', error: 'Отменено пользователем' }
            : t
        )
      })),
      retryTask: (id) => set((state) => ({
        tasks: state.tasks.map(t =>
          t.id === id
            ? { ...t, status: 'queued', progress: 0, error: undefined, createdAt: Date.now() }
            : t
        ).sort((a, b) => b.createdAt - a.createdAt)
      })),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => (t.id === id ? { ...t, ...updates } : t))
      })),
      restoreTask: (task) => set((state) => ({
        tasks: [...state.tasks, task].sort((a, b) => b.createdAt - a.createdAt)
      })),
      restoreTasks: (tasksToRestore) => set((state) => ({
        tasks: [...state.tasks, ...tasksToRestore].sort((a, b) => b.createdAt - a.createdAt)
      })),
      reorderTasks: (activeId, overId) => set((state) => {
        const oldIndex = state.tasks.findIndex(t => t.id === activeId);
        const newIndex = state.tasks.findIndex(t => t.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          const newTasks = [...state.tasks];
          const [movedTask] = newTasks.splice(oldIndex, 1);
          newTasks.splice(newIndex, 0, movedTask);
          return { tasks: newTasks };
        }
        return state;
      }),
      clearCompleted: () => set((state) => ({
        tasks: state.tasks.filter(t => t.status === 'queued' || t.status === 'running')
      })),
      clearAll: () => set({ tasks: [] }),
    }),
    {
      name: 'era2-queue-storage',
    }
  )
);
