/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useQueueStore } from './store';

describe('useQueueStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useQueueStore.getState().clearAll();
  });

  it('adds a new task with status queued', () => {
    useQueueStore.getState().addTask({
      type: 'text',
      prompt: 'Test prompt',
      cost: 10,
    });

    const tasks = useQueueStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].type).toBe('text');
    expect(tasks[0].prompt).toBe('Test prompt');
    expect(tasks[0].status).toBe('queued');
    expect(tasks[0].progress).toBe(0);
    expect(tasks[0].id).toBeDefined();
  });

  it('removes a task', () => {
    useQueueStore.getState().addTask({
      type: 'text',
      prompt: 'Test prompt',
      cost: 10,
    });
    
    const tasks = useQueueStore.getState().tasks;
    const taskId = tasks[0].id;
    
    useQueueStore.getState().removeTask(taskId);
    expect(useQueueStore.getState().tasks).toHaveLength(0);
  });

  it('cancels a queued task', () => {
    useQueueStore.getState().addTask({
      type: 'text',
      prompt: 'Test prompt',
      cost: 10,
    });
    
    const taskId = useQueueStore.getState().tasks[0].id;
    useQueueStore.getState().cancelTask(taskId);
    
    expect(useQueueStore.getState().tasks[0].status).toBe('canceled');
  });

  it('retries a failed task', () => {
    useQueueStore.getState().addTask({
      type: 'text',
      prompt: 'Test prompt',
      cost: 10,
    });
    
    const taskId = useQueueStore.getState().tasks[0].id;
    useQueueStore.getState().updateTask(taskId, { status: 'failed', error: 'Error' });
    
    useQueueStore.getState().retryTask(taskId);
    
    const task = useQueueStore.getState().tasks.find(t => t.id === taskId);
    expect(task?.status).toBe('queued');
    expect(task?.progress).toBe(0);
    expect(task?.error).toBeUndefined();
  });
});
