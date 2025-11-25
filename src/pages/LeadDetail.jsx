import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MessageSquare, 
  Tag,
  Clock,
  DollarSign,
  Building2,
  MapPin,
  Calendar,
  User,
  Edit,
  Trash2,
  Plus,
  Send,
  FileText,
  CheckCircle2,
  ArrowRight,
  Bot,
  Loader2
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import LeadModal from '../components/leads/LeadModal';
import { Skeleton } from "@/components/ui/skeleton";

const temperatureColors = {
  quente: 'bg-red-100 text-red-700',
  morno: 'bg-yellow-100 text-yellow-700',
  frio: 'bg-blue-100 text-blue-700'
};

const activityIcons = {
  criacao: User,
  etapa_mudada: ArrowRight,
  mensagem_enviada: Send,
  mensagem_recebida: MessageSquare,
  tarefa_criada: Clock,
  tarefa_concluida: CheckCircle2,
  tag_adicionada: Tag,
  nota_adicionada: FileText,
  ligacao: Phone,
  email: Mail,
  automacao: Bot,
  ia: Bot
};

export default function LeadDetail() {
  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const leadId = urlParams.get('id');

  useEffect(() => {
    if (leadId) {
      loadData();
    }
  }, [leadId]);

  const loadData = async () => {
    try {
      const [leadData, activitiesData, tasksData, conversationsData, funnelsData] = await Promise.all([
        base44.entities.Lead.filter({ id: leadId }),
        base44.entities.Activity.filter({ lead_id: leadId }, '-created_date', 50),
        base44.entities.Task.filter({ lead_id: leadId }, '-created_date', 20),
        base44.entities.Conversation.filter({ lead_id: leadId }, '-created_date', 10),
        base44.entities.Funnel.filter({ is_active: true })
      ]);
      
      setLead(leadData[0]);
      setActivities(activitiesData);
      setTasks(tasksData);
      setConversations(conversationsData);
      setFunnels(funnelsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSavingNote(true);

    try {
      const user = await base44.auth.me();
      await base44.entities.Activity.create({
        lead_id: leadId,
        type: 'nota_adicionada',
        title: 'Nota adicionada',
        description: newNote,
        performed_by: user.email,
        performed_by_name: user.full_name
      });
      setNewNote('');
      loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja excluir este lead?')) {
      await base44.entities.Lead.delete(leadId);
      window.location.href = createPageUrl('Leads');
    }
  };

  const formatCurrency = (value) => {
    if (!value) return 'Não informado';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
  };

  const formatRelativeTime = (date) => {
    if (!date) return '';
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
  };

  if (loading) {
    return (
      <div className="p-6">
        <Skeleton className="h-10 w-32 mb-6" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="h-96 col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="p-6">
        <p>Lead não encontrado</p>
        <Link to={createPageUrl('Leads')}>
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('Leads')}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={lead.avatar_url} />
              <AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
                {lead.name?.charAt(0) || 'L'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{lead.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={temperatureColors[lead.temperature]}>
                  {lead.temperature}
                </Badge>
                <Badge variant="outline">{lead.stage_name}</Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setModalOpen(true)}>
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
          <Button variant="outline" className="text-red-600" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-2" />
            Excluir
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        <Button variant="outline" className="text-green-600">
          <MessageSquare className="w-4 h-4 mr-2" />
          WhatsApp
        </Button>
        <Button variant="outline">
          <Phone className="w-4 h-4 mr-2" />
          Ligar
        </Button>
        <Button variant="outline">
          <Mail className="w-4 h-4 mr-2" />
          E-mail
        </Button>
        <Button variant="outline">
          <Clock className="w-4 h-4 mr-2" />
          Criar Tarefa
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="timeline" className="space-y-4">
            <TabsList>
              <TabsTrigger value="timeline">Linha do Tempo</TabsTrigger>
              <TabsTrigger value="tasks">Tarefas ({tasks.length})</TabsTrigger>
              <TabsTrigger value="conversations">Conversas ({conversations.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline">
              {/* Add Note */}
              <Card className="mb-4">
                <CardContent className="p-4">
                  <Textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Adicionar uma nota..."
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <Button onClick={handleAddNote} disabled={savingNote || !newNote.trim()}>
                      {savingNote ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                      Adicionar Nota
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center text-slate-500">
                      <Clock className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p>Nenhuma atividade registrada</p>
                    </CardContent>
                  </Card>
                ) : (
                  activities.map((activity) => {
                    const Icon = activityIcons[activity.type] || Clock;
                    return (
                      <div key={activity.id} className="flex gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-slate-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-slate-800">{activity.title}</p>
                            <span className="text-xs text-slate-400">{formatRelativeTime(activity.created_date)}</span>
                          </div>
                          {activity.description && (
                            <p className="text-sm text-slate-600 mt-1">{activity.description}</p>
                          )}
                          {activity.performed_by_name && (
                            <p className="text-xs text-slate-400 mt-1">Por {activity.performed_by_name}</p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </TabsContent>

            <TabsContent value="tasks">
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center text-slate-500">
                      <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p>Nenhuma tarefa para este lead</p>
                    </CardContent>
                  </Card>
                ) : (
                  tasks.map((task) => (
                    <Card key={task.id}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <p className={cn("font-medium", task.status === 'concluida' && "line-through text-slate-400")}>
                            {task.title}
                          </p>
                          {task.due_date && (
                            <p className="text-sm text-slate-500 mt-1">
                              Vencimento: {formatDate(task.due_date)}
                            </p>
                          )}
                        </div>
                        <Badge variant={task.status === 'concluida' ? 'default' : 'secondary'}>
                          {task.status}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="conversations">
              <div className="space-y-3">
                {conversations.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center text-slate-500">
                      <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p>Nenhuma conversa registrada</p>
                    </CardContent>
                  </Card>
                ) : (
                  conversations.map((conv) => (
                    <Link key={conv.id} to={createPageUrl(`Inbox?conversation=${conv.id}`)}>
                      <Card className="hover:bg-slate-50 transition-colors cursor-pointer">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{conv.channel}</Badge>
                              <Badge variant={conv.status === 'aberta' ? 'default' : 'secondary'}>
                                {conv.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600 mt-1 line-clamp-1">
                              {conv.last_message}
                            </p>
                          </div>
                          <span className="text-xs text-slate-400">
                            {formatRelativeTime(conv.last_message_at)}
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Lead Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-400" />
                <span className="text-sm">{lead.phone || 'Não informado'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-sm">{lead.email || 'Não informado'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span className="text-sm">{lead.company || 'Não informado'}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="text-sm">{lead.city || 'Não informado'}{lead.state && `, ${lead.state}`}</span>
              </div>
              <div className="flex items-center gap-3">
                <DollarSign className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium">{formatCurrency(lead.value)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-sm">Criado em {formatDate(lead.created_date)}</span>
              </div>
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-sm">{lead.assigned_name || 'Sem responsável'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lead.tags?.length > 0 ? (
                  lead.tags.map((tag, i) => (
                    <Badge key={i} variant="outline">{tag}</Badge>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">Nenhuma tag</p>
                )}
                <Button variant="outline" size="sm" className="h-6">
                  <Plus className="w-3 h-3 mr-1" />
                  Adicionar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {lead.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Observações</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">{lead.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        lead={lead}
        funnels={funnels}
        onSave={loadData}
      />
    </div>
  );
}