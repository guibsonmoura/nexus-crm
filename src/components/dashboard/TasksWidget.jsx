import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Phone, 
  Mail, 
  Calendar, 
  FileText, 
  MessageSquare, 
  ArrowRight,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";

const typeIcons = {
  ligacao: Phone,
  email: Mail,
  reuniao: Calendar,
  proposta: FileText,
  follow_up: MessageSquare,
  whatsapp: MessageSquare,
  outro: Clock
};

const priorityColors = {
  baixa: 'border-l-slate-300',
  normal: 'border-l-blue-400',
  alta: 'border-l-orange-400',
  urgente: 'border-l-red-500'
};

export default function TasksWidget({ tasks, onToggleTask }) {
  const pendingTasks = tasks.filter(t => t.status === 'pendente');
  const overdueTasks = pendingTasks.filter(t => t.due_date && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date)));

  const formatDueDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    if (isToday(d)) return 'Hoje';
    return format(d, "dd MMM", { locale: ptBR });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">Minhas Tarefas</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-slate-500">{pendingTasks.length} pendentes</span>
            {overdueTasks.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {overdueTasks.length} atrasadas
              </Badge>
            )}
          </div>
        </div>
        <Link 
          to={createPageUrl('Tasks')}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Ver todas
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
        {pendingTasks.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <p>Nenhuma tarefa pendente</p>
          </div>
        ) : (
          pendingTasks.slice(0, 5).map((task) => {
            const TypeIcon = typeIcons[task.type] || Clock;
            const isOverdue = task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date));
            
            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-start gap-3 p-3 border-l-4 hover:bg-slate-50 transition-colors",
                  priorityColors[task.priority] || 'border-l-slate-200'
                )}
              >
                <Checkbox
                  checked={task.status === 'concluida'}
                  onCheckedChange={() => onToggleTask?.(task)}
                  className="mt-0.5"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 line-clamp-1">{task.title}</p>
                  {task.lead_name && (
                    <p className="text-xs text-slate-500 mt-0.5">{task.lead_name}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className={cn(
                    "p-1.5 rounded-lg",
                    isOverdue ? "bg-red-100" : "bg-slate-100"
                  )}>
                    <TypeIcon className={cn(
                      "w-3.5 h-3.5",
                      isOverdue ? "text-red-600" : "text-slate-500"
                    )} />
                  </div>
                  {task.due_date && (
                    <span className={cn(
                      "text-xs font-medium whitespace-nowrap",
                      isOverdue ? "text-red-600" : "text-slate-500"
                    )}>
                      {formatDueDate(task.due_date)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}