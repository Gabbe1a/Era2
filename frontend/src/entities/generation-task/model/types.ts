export type GenType = 'text' | 'image' | 'video' | 'audio';
export type TaskStatus = 'queued' | 'running' | 'done' | 'failed' | 'canceled';

export interface GenerationTask {
  id: string;
  prompt: string;
  type: GenType;
  model: string;
  status: TaskStatus;
  progress: number; // 0-100
  createdAt: number;
  error?: string;
  durationEstimateStr: string;
  credits: number;
}
