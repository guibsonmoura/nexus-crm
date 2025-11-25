import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Search, 
  Megaphone,
  Send,
  Pause,
  Play,
  Eye,
  BarChart3,
  Users,
  CheckCircle2,
  MessageSquare,
  Bot,
  Clock,
  Loader2,
  MoreHorizontal,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

const statusConfig = {
  rascunho: { label: 'Rascunho', color: 'bg-slate-100 text-slate-700' },
  agendada: { label: 'Agendada', color: 'bg-blue-100 text-blue-700' },
  em_execucao: { label: 'Em Execução', color: 'bg-emerald-100 text-emerald-700' },
  pausada: { label: 'Pausada', color: 'bg-yellow-100 text-yellow-700' },
  concluida: { label: 'Concluída', color: 'bg-green-100 text-green-700' },
  cancelada: { label: 'Cancelada', color: 'bg-red-100 text-red-700' }
};

export default function Campaigns() {
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState([]);
  const [tags, setTags] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'texto',
    channel: 'whatsapp',
    message_content: '',
    use_ai_personalization: false
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [campaignsData, tagsData] = await Promise.all([
        base44.entities.Campaign.list('-created_date', 100),
        base44.entities.Tag.list()
      ]);
      setCampaigns(campaignsData);
      setTags(tagsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredCampaigns = campaigns.filter(c => {
    const matchesSearch = !search || c.name?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleNew = () => {
    setEditingCampaign(null);
    setFormData({
      name: '',
      description: '',
      type: 'texto',
      channel: 'whatsapp',
      message_content: '',
      use_ai_personalization: false
    });
    setModalOpen(true);
  };

  const handleEdit = (campaign) => {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name || '',
      description: campaign.description || '',
      type: campaign.type || 'texto',
      channel: campaign.channel || 'whatsapp',
      message_content: campaign.message_content || '',
      use_ai_personalization: campaign.use_ai_personalization || false
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingCampaign) {
        await base44.entities.Campaign.update(editingCampaign.id, formData);
      } else {
        await base44.entities.Campaign.create({ ...formData, status: 'rascunho' });
      }
      loadData();
      setModalOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (campaign) => {
    if (confirm('Tem certeza que deseja excluir esta campanha?')) {
      await base44.entities.Campaign.delete(campaign.id);
      loadData();
    }
  };

  const handleStatusChange = async (campaign, newStatus) => {
    await base44.entities.Campaign.update(campaign.id, { status: newStatus });
    loadData();
  };

  const stats = {
    total: campaigns.length,
    em_execucao: campaigns.filter(c => c.status === 'em_execucao').length,
    concluidas: campaigns.filter(c => c.status === 'concluida').length,
    total_enviadas: campaigns.reduce((sum, c) => sum + (c.sent_count || 0), 0)
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Campanhas</h1>
          <p className="text-slate-500 mt-1">Disparos em massa e comunicação segmentada</p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Campanha
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Megaphone className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                <p className="text-sm text-slate-500">Total de campanhas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Play className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.em_execucao}</p>
                <p className="text-sm text-slate-500">Em execução</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.concluidas}</p>
                <p className="text-sm text-slate-500">Concluídas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-violet-100 rounded-lg">
                <Send className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.total_enviadas}</p>
                <p className="text-sm text-slate-500">Mensagens enviadas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar campanhas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="rascunho">Rascunho</TabsTrigger>
            <TabsTrigger value="em_execucao">Em Execução</TabsTrigger>
            <TabsTrigger value="concluida">Concluídas</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCampaigns.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500">
            <Megaphone className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>Nenhuma campanha encontrada</p>
          </div>
        ) : (
          filteredCampaigns.map((campaign) => {
            const config = statusConfig[campaign.status] || statusConfig.rascunho;
            const progress = campaign.total_recipients > 0 
              ? (campaign.sent_count / campaign.total_recipients) * 100 
              : 0;

            return (
              <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{campaign.name}</CardTitle>
                      <Badge className={cn("mt-2", config.color)}>
                        {config.label}
                      </Badge>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(campaign)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        {campaign.status === 'rascunho' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(campaign, 'em_execucao')}>
                            <Play className="w-4 h-4 mr-2" />
                            Iniciar
                          </DropdownMenuItem>
                        )}
                        {campaign.status === 'em_execucao' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(campaign, 'pausada')}>
                            <Pause className="w-4 h-4 mr-2" />
                            Pausar
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(campaign)}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {campaign.description && (
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{campaign.description}</p>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">Enviadas</span>
                      <span className="font-medium">{campaign.sent_count || 0} / {campaign.total_recipients || 0}</span>
                    </div>
                    <Progress value={progress} className="h-2" />

                    <div className="grid grid-cols-3 gap-2 text-center pt-2">
                      <div>
                        <p className="text-lg font-semibold text-emerald-600">{campaign.delivered_count || 0}</p>
                        <p className="text-xs text-slate-500">Entregues</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-blue-600">{campaign.read_count || 0}</p>
                        <p className="text-xs text-slate-500">Lidas</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-violet-600">{campaign.replied_count || 0}</p>
                        <p className="text-xs text-slate-500">Respostas</p>
                      </div>
                    </div>
                  </div>

                  {campaign.use_ai_personalization && (
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                      <Bot className="w-4 h-4 text-violet-500" />
                      <span className="text-xs text-violet-600">IA Personalização ativa</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCampaign ? 'Editar Campanha' : 'Nova Campanha'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label>Nome da Campanha *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Black Friday 2024"
                required
              />
            </div>

            <div>
              <Label>Descrição</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Breve descrição da campanha"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Canal</Label>
                <Select value={formData.channel} onValueChange={(v) => setFormData({ ...formData, channel: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="email">E-mail</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="texto">Texto</SelectItem>
                    <SelectItem value="imagem">Imagem</SelectItem>
                    <SelectItem value="carrossel">Carrossel</SelectItem>
                    <SelectItem value="audio">Áudio</SelectItem>
                    <SelectItem value="video">Vídeo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Mensagem</Label>
              <Textarea
                value={formData.message_content}
                onChange={(e) => setFormData({ ...formData, message_content: e.target.value })}
                placeholder="Escreva sua mensagem... Use {nome} para personalizar"
                rows={5}
              />
              <p className="text-xs text-slate-500 mt-1">
                Variáveis disponíveis: {'{nome}'}, {'{telefone}'}, {'{email}'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="ai"
                checked={formData.use_ai_personalization}
                onChange={(e) => setFormData({ ...formData, use_ai_personalization: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="ai" className="cursor-pointer flex items-center gap-2">
                <Bot className="w-4 h-4 text-violet-500" />
                Usar IA para personalizar mensagens
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingCampaign ? 'Salvar' : 'Criar Campanha'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}