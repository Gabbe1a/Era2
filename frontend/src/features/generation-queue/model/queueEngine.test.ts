/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useQueueStore } from './store';
import { renderHook } from '@testing-library/react';
import { useQueueEngine } from './queueEngine';

describe('useQueueEngine', () => {
  beforeEach(() => {
    useQueueStore.getState().clearAll();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('processes queued tasks up to MAX_CONCURRENT', () => {
    const { result } = renderHook(() => useQueueEngine());
    
    // Add 3 tasks
    useQueueStore.getState().addTask({ type: 'text', prompt: '1', cost: 10 });
    useQueueStore.getState().addTask({ type: 'text', prompt: '2', cost: 10 });
    useQueueStore.getState().addTask({ type: 'text', prompt: '3', cost: 10 });

    // Initial state: all 3 queued
    expect(useQueueStore.getState().tasks.filter(t => t.status === 'queued')).toHaveLength(3);

    // Fast forward 1 tick (1000ms)
    vi.advanceTimersByTime(1000);

    const tasks = useQueueStore.getState().tasks;
    const running = tasks.filter(t => t.status === 'running');
    const queued = tasks.filter(t => t.status === 'queued');

    // Only 2 should be running due to MAX_CONCURRENT = 2
    expect(running).toHaveLength(2);
    expect(queued).toHaveLength(1);
  });

  it('progresses running tasks over time', () => {
    renderHook(() => useQueueEngine());
    
    useQueueStore.getState().addTask({ type: 'text', prompt: '1', cost: 10 });

    // Tick to start the task
    vi.advanceTimersByTime(1000);
    
    const taskStarted = useQueueStore.getState().tasks[0];
    expect(taskStarted.status).toBe('running');
    expect(taskStarted.progress).toBeGreaterThanOrEqual(2);

    // Provide random mock to avoid failure logic during testing
    const mathRandomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.9); // No failure, high progress

    // Tick again to make progress
    vi.advanceTimersByTime(1000);
    
    const taskProgressed = useQueueStore.getState().tasks[0];
    expect(taskProgressed.progress).toBeGreaterThan(0);
    
    mathRandomSpy.mockRestore();
  });
});
