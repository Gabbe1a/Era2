import { useState, useRef, useEffect } from 'react';
import { RotateCcw, X, MoreHorizontal, Download, FileText, Image as ImageIcon, Video, Music, Trash2, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GenerationTask } from '../../../../entities/generation-task';
import { useQueueStore } from '../model/store';
import { StatusBadge } from './StatusBadge';
import { cn } from '../../../shared/lib/cn';

const typeIcons = {
  text: FileText,
  image: ImageIcon,
  video: Video,
  audio: Music,
};

export function TaskCard({ task }: { task: GenerationTask }) {
  const { cancelTask, retryTask, removeTask, restoreTask, tasks } = useQueueStore();
  const Icon = typeIcons[task.type] || FileText;
  const position = tasks.filter(t => t.status === 'queued').findIndex(t => t.id === task.id) + 1;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: task.status !== 'queued'
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <div ref={setNodeRef} style={style} className={cn("relative", isDragging ? 'z-[100]' : menuOpen ? 'z-50' : 'z-10')}>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "bg-[var(--c-bg-1)] border border-solid flex flex-col gap-4 overflow-visible p-4 relative rounded-[16px] shrink-0 w-full mb-3 transition-colors group",
          task.status === 'running' ? "border-[var(--c-accent-glow)]" : "border-[var(--c-line)] hover:bg-[var(--c-bg-2)]",
          isDragging && "opacity-50 shadow-lg"
        )}
      >
        
        {/* Top Section */}
        <div className="flex gap-[12px] items-start w-full">
          {/* Drag Handle */}
          <div 
            {...attributes} 
            {...listeners}
            aria-label="Перетащить задачу"
            className={cn(
              "shrink-0 w-4 flex mt-2 justify-center text-[var(--c-fg-dim)] opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing",
              task.status !== 'queued' && "invisible pointer-events-none"
            )}
          >
            <GripVertical className="w-4 h-4" />
          </div>
        {/* Thumb */}
        <div className={cn(
          "flex items-center justify-center overflow-clip relative rounded-[12px] shrink-0 size-[56px]",
          task.status === 'running' ? "bg-[var(--c-accent-soft)]" : "bg-gradient-to-br from-[#3b1a0a] to-[#1a1614]"
        )}>
          <Icon className="w-5 h-5 text-[var(--c-accent-2)]" />
        </div>
        
        {/* Mid */}
        <div className="flex flex-[1_0_0] flex-col gap-[7px] items-start min-w-px overflow-visible relative mt-0.5">
          <p className="font-medium leading-[normal] text-[15px] text-[var(--c-fg)] w-full break-words line-clamp-2">
            {task.prompt}
          </p>
          <div className="flex gap-[8px] items-center flex-wrap overflow-clip relative shrink-0 w-full">
            <div className="bg-[var(--c-bg-2)] flex gap-[6px] items-center overflow-clip px-[8px] py-[3px] relative rounded-[999px] shrink-0">
              <div className="relative shrink-0 size-[6px] rounded-full bg-[var(--c-accent-2)]" />
              <p className="font-['Geist_Mono',monospace] font-normal leading-[normal] text-[12px] text-[var(--c-fg-dim)] whitespace-nowrap">
                {task.model}
              </p>
            </div>
          </div>
        </div>
        
        <div className="relative" ref={menuRef}>
          <button 
            aria-label="Меню задачи"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            onClick={() => setMenuOpen(!menuOpen)} 
            className="bg-[var(--c-bg-2)] border border-[var(--c-line)] border-solid flex items-center justify-center overflow-clip relative rounded-[8px] shrink-0 size-[32px] hover:bg-[var(--c-bg-3)] hover:text-[var(--c-fg)] text-[var(--c-fg-mute)] transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          
          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+4px)] w-48 bg-[var(--c-bg-1)] border border-[var(--c-line)] rounded-[12px] shadow-lg overflow-hidden z-10 py-1">
              <button 
                onClick={() => {
                  removeTask(task.id);
                  setMenuOpen(false);
                  toast('Задача удалена', {
                    action: {
                      label: 'Отменить',
                      onClick: () => restoreTask(task)
                    }
                  });
                }} 
                className="w-full text-left px-4 py-2.5 text-[13px] text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Удалить задачу
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Progress Line */}
      {task.status === 'running' && (
        <div 
          className="bg-[var(--c-bg-3)] flex h-[5px] items-start overflow-clip relative rounded-[999px] shrink-0 w-full"
          role="progressbar" 
          aria-valuenow={task.progress || 0} 
          aria-valuemin={0} 
          aria-valuemax={100}
        >
          <motion.div 
            className="h-full relative rounded-[999px] shrink-0 bg-gradient-to-r from-[var(--c-accent)] to-[var(--c-accent-2)]" 
            initial={{ width: 0 }}
            animate={{ width: `${task.progress}%` }}
            transition={{ ease: "linear", duration: 0.5 }}
          />
        </div>
      )}

      {/* Bottom Section */}
      <div className="flex items-center justify-between pt-1 border-t border-[var(--c-line)]">
        <div className="flex items-center gap-3">
          <StatusBadge status={task.status} />
          {task.status === 'running' && (
            <p className="font-['Geist_Mono',monospace] font-medium leading-[normal] text-[13px] text-[var(--c-accent-2)] whitespace-nowrap">
              {task.progress}%
            </p>
          )}
        </div>
        
        <p aria-live="polite" className="font-normal leading-[normal] text-[12px] text-[var(--c-fg-mute)] text-right">
          {task.status === 'running' ? `≈ ${task.durationEstimateStr || '15 сек'} · ${task.credits || 10} cr` : 
            task.status === 'done' ? `готово за ${task.durationEstimateStr || '15 сек'} · ${task.credits || 10} cr` :
            task.status === 'queued' ? `позиция ${position} в очереди · ${task.credits || 10} cr` :
            task.status === 'failed' ? (task.error || 'ошибка генерации') : 'отменено пользователем'}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-[8px] w-full mt-1">
        {(task.status === 'queued' || task.status === 'running') && (
          <button onClick={() => cancelTask(task.id)} className="bg-[var(--c-bg-2)] border border-[var(--c-line)] border-solid flex-1 flex items-center justify-center gap-2 overflow-clip relative rounded-[12px] h-[40px] hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-500 text-[var(--c-fg-mute)] text-[13px] font-medium transition-colors">
            <X className="w-4 h-4" /> Отменить
          </button>
        )}

        {(task.status === 'failed' || task.status === 'canceled') && (
          <button onClick={() => retryTask(task.id)} className="bg-[var(--c-bg-2)] border border-[var(--c-line)] border-solid flex-1 flex items-center justify-center gap-2 overflow-clip relative rounded-[12px] h-[40px] hover:bg-[var(--c-accent-glow)] hover:border-[var(--c-accent)] text-[var(--c-accent-2)] text-[13px] font-medium transition-colors">
            <RotateCcw className="w-4 h-4" /> Повторить
          </button>
        )}

        {task.status === 'done' && (
          <button className="bg-[var(--c-bg-2)] border border-[var(--c-line)] border-solid flex-1 flex items-center justify-center gap-2 overflow-clip relative rounded-[12px] h-[40px] hover:bg-green-500/10 hover:border-green-500/30 hover:text-green-500 text-[var(--c-accent-2)] text-[13px] font-medium transition-colors">
            <Download className="w-4 h-4" /> Скачать
          </button>
        )}
      </div>
    </motion.div>
  </div>
  );
}
