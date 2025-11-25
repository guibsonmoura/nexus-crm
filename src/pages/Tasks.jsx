import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Search, 
  Calendar,
  Clock,
  Phone,
  Mail,
  MessageSquare,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  User
} from 'lucide-react';
import { format, isPast, isToday, isTomorrow, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const typeConfig = {
  ligacao: { icon: Phone, label: 'Ligação', color: 'bg-green-100 text-green-700' },
  email: { icon: Mail, label: 'E-mail', color: 'bg-blue-100 text-blue-700' },
  reuniao: { icon: Calendar, label: 'Reunião', color: 'bg-purple-100 text-purple-700' },
  proposta: { icon: FileText, label: 'Proposta', color: 'bg-orange-100 text-orange-700' },
  follow_up: { icon: MessageSquare, label: 'Follow-up', color: 'bg-cyan-100 text-cyan-700' },
  whatsapp: { icon: MessageSquare, label: 'WhatsApp', color: 'bg-emerald-100 text-emerald-700' },
  outro: { icon: Clock, label: 'Outro', color: 'bg-slate-100 text-slate-700' }
};

const priorityColors = {
  baixa: 'border-l-slate-300',
  normal: 'border-l-blue-400',
  alta: 'border-l-orange-400',
  urgente: 'border-l-red-500'
};

export default function Tasks() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState('pendente');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'outro',
    lead_id: '',
    due_date: '',
    priority: 'normal'
  });

  useEffect(() => {
    loadData();
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (e) {}
  };

  const loadData = async () => {
    try {
      const [tasksData, leadsData] = await Promise.all([
        base44.entities.Task.list('-created_date', 200),
        base44.entities.Lead.list('-created_date', 100)
      ]);
      setTasks(tasksData);
      setLeads(leadsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = !search || 
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.lead_name?.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = filter === 'todas' || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  const tasksByDate = {
    atrasadas: filteredTasks.filter(t => t.status === 'pendente' && t.due_date && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))),
    hoje: filteredTasks.filter(t => t.status === 'pendente' && t.due_date && isToday(new Date(t.due_date))),
    amanha: filteredTasks.filter(t => t.status === 'pendente' && t.due_date && isTomorrow(new Date(t.due_date))),
    proximas: filteredTasks.filter(t => t.status === 'pendente' && (!t.due_date || (!isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date)) && !isTomorrow(new Date(t.due_date))))),
    concluidas: filteredTasks.filter(t => t.status === 'concluida')
  };

  const handleToggleTask = async (task) => {
    const newStatus = task.status === 'pendente' ? 'concluida' : 'pendente';
    
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, status: newStatus, completed_at: newStatus === 'concluida' ? new Date().toISOString() : null } : t
    ));

    await base44.entities.Task.update(task.id, { 
      status: newStatus,
      completed_at: newStatus === 'concluida' ? new Date().toISOString() : null
    });
  };

  const handleNew = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      type: 'outro',
      lead_id: '',
      due_date: format(addDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm"),
      priority: 'normal'
    });
    setModalOpen(true);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      type: task.type || 'outro',
      lead_id: task.lead_id || '',
      due_date: task.due_date ? format(new Date(task.due_date), "yyyy-MM-dd'T'HH:mm") : '',
      priority: task.priority || 'normal'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const lead = leads.find(l => l.id === formData.lead_id);
    const data = {
      ...formData,
      lead_name: lead?.name || '',
      assigned_to: user?.email,
      assigned_name: user?.full_name,
      due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null
    };

    try {
      if (editingTask) {
        await base44.entities.Task.update(editingTask.id, data);
      } else {
        await base44.entities.Task.create({ ...data, status: 'pendente' });
      }
      loadData();
      setModalOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const formatDueDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    if (isToday(d)) return 'Hoje, ' + format(d, 'HH:mm');
    if (isTomorrow(d)) return 'Amanhã, ' + format(d, 'HH:mm');
    return format(d, "dd/MM, HH:mm", { locale: ptBR });
  };

  const TaskItem = ({ task }) => {
    const config = typeConfig[task.type] || typeConfig.outro;
    const TypeIcon = config.icon;
    const isOverdue = task.status === 'pendente' && task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date));

    return (
      <div 
        className={cn(
          "flex items-start gap-3 p-4 bg-white rounded-lg border border-slate-200 border-l-4 hover:shadow-md transition-all cursor-pointer group",
          priorityColors[task.priority]
        )}
        onClick={() => handleEdit(task)}
      >
        <Checkbox
          checked={task.status === 'concluida'}
          onCheckedChange={(e) => { e.stopPropagation(); handleToggleTask(task); }}
          onClick={(e) => e.stopPropagation()}
          className="mt-0.5"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={cn(
              "font-medium text-slate-800",
              task.status === 'concluida' && "line-through text-slate-400"
            )}>
              {task.title}
            </h3>
            <Badge className={cn("text-xs", config.color)}>
              <TypeIcon className="w-3 h-3 mr-1" />
              {config.label}
            </Badge>
          </div>

          {task.lead_name && (
            <Link 
              to={createPageUrl(`LeadDetail?id=${task.lead_id}`)}
              className="text-sm text-blue-600 hover:underline mt-1 inline-block"
              onClick={(e) => e.stopPropagation()}
            >
              {task.lead_name}
            </Link>
          )}

          {task.description && (
            <p className="text-sm text-slate-500 mt-1 line-clamp-2">{task.description}</p>
          )}

          <div className="flex items-center gap-4 mt-2">
            {task.due_date && (
              <span className={cn(
                "text-xs flex items-center gap-1",
                isOverdue ? "text-red-600" : "text-slate-500"
              )}>
                {isOverdue && <AlertTriangle className="w-3 h-3" />}
                <Clock className="w-3 h-3" />
                {formatDueDate(task.due_date)}
              </span>
            )}
            {task.assigned_name && (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <User className="w-3 h-3" />
                {task.assigned_name}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const TaskSection = ({ title, tasks, icon: Icon, iconColor }) => {
    if (tasks.length === 0) return null;
    
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Icon className={cn("w-4 h-4", iconColor)} />
          <h2 className="font-semibold text-slate-700">{title}</h2>
          <Badge variant="secondary">{tasks.length}</Badge>
        </div>
        <div className="space-y-2">
          {tasks.map(task => <TaskItem key={task.id} task={task} />)}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tarefas</h1>
          <p className="text-slate-500 mt-1">
            {tasksByDate.atrasadas.length > 0 && (
              <span className="text-red-600">{tasksByDate.atrasadas.length} atrasadas • </span>
            )}
            {tasksByDate.hoje.length} para hoje
          </p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Tarefa
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar tarefas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="pendente">Pendentes</TabsTrigger>
            <TabsTrigger value="concluida">Concluídas</TabsTrigger>
            <TabsTrigger value="todas">Todas</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Tasks */}
      <div className="space-y-8">
        <TaskSection 
          title="Atrasadas" 
          tasks={tasksByDate.atrasadas} 
          icon={AlertTriangle}
          iconColor="text-red-500"
        />
        <TaskSection 
          title="Hoje" 
          tasks={tasksByDate.hoje} 
          icon={Clock}
          iconColor="text-blue-500"
        />
        <TaskSection 
          title="Amanhã" 
          tasks={tasksByDate.amanha} 
          icon={Calendar}
          iconColor="text-orange-500"
        />
        <TaskSection 
          title="Próximas" 
          tasks={tasksByDate.proximas} 
          icon={Calendar}
          iconColor="text-slate-400"
        />
        {filter !== 'pendente' && (
          <TaskSection 
            title="Concluídas" 
            tasks={tasksByDate.concluidas} 
            icon={CheckCircle2}
            iconColor="text-emerald-500"
          />
        )}
      </div>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="O que precisa ser feito?"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeConfig).map(([value, config]) => (
                      <SelectItem key={value} value={value}>
                        <div className="flex items-center gap-2">
                          <config.icon className="w-4 h-4" />
                          {config.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Prioridade</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Lead relacionado</Label>
              <Select value={formData.lead_id} onValueChange={(v) => setFormData({ ...formData, lead_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um lead (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {leads.map(lead => (
                    <SelectItem key={lead.id} value={lead.id}>{lead.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Data/Hora</Label>
              <Input
                type="datetime-local"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detalhes da tarefa..."
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingTask ? 'Salvar' : 'Criar Tarefa'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}