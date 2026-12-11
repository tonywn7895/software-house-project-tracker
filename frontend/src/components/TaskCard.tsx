import { GripVertical, Pencil, Trash2 } from "lucide-react";
import type { Task, TaskPriority } from "../types";

interface TaskCardProps {
  task: Task;
  onDragStart: (taskId: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  URGENT: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  HIGH: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  MEDIUM: "bg-sky-500/20 text-sky-300 border-sky-500/40",
  LOW: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
};

export function TaskCard({ task, onDragStart, onEdit, onDelete }: TaskCardProps) {
  return (
    <div
      draggable
      onDragStart={() => onDragStart(task.id)}
      className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/60 rounded-xl p-3.5 shadow-sm hover:shadow-indigo-500/10 transition cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
            #{task.tag}
          </span>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit task"
            className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-indigo-300 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <GripVertical className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-slate-100 leading-snug">
            {task.title}
          </h4>
          {task.description && (
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}