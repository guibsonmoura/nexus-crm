import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Zap,
  ArrowRight,
  MessageSquare,
  Tag,
  UserPlus,
  Clock,
  Bot,
  Trash2,
  MoreHorizontal,
  Play,
  Pause,
  Activity,
  Loader2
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

const triggerConfig = {
  novo_lead: { label: 'Novo lead criado', icon: UserPlus, color: 'bg-green-100 text-green-700' },
  etapa_mudada: { label: 'Lead mudou de etapa', icon: ArrowRight, color: 'bg-blue-100 text-blue-700' },
  tag_adicionada: { label: 'Tag adicionada', icon: Tag, color: 'bg-purple-100 text-purple-700' },
  sem_resposta: { label: 'Sem resposta (tempo)', icon: Clock, color: 'bg-orange-100 text-orange-700' },
  conversa_iniciada: { label: 'Conversa iniciada', icon: MessageSquare, color: 'bg-cyan-100 text-cyan-700' },
  atendente_alterado: { label: 'Atendente alterado', icon: UserPlus, color: 'bg-pink-100 text-pink-700' },
  tempo_na_etapa: { label: 'Tempo na etapa', icon: Clock, color: 'bg-yellow-100 text-yellow-700' }
};

const actionConfig = {
  enviar_mensagem: { label: 'Enviar mensagem', icon: MessageSquare },
  criar_tarefa: { label: 'Criar tarefa', icon: Clock },
  adicionar_tag: { label: 'Adicionar tag', icon: Tag },
  mudar_etapa: { label: 'Mudar etapa', icon: ArrowRight },
  atribuir_atendente: { label: 'Atribuir atendente', icon: UserPlus },
  chamar_ia: { label: 'Chamar IA', icon: Bot }
};

export default function Automations() {
  const [loading, setLoading] = useState(true);
  const [automations, setAutomations] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAutomation, setEditingAutomation] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger_type: 'novo_lead',
    trigger_config: {},
    actions: [],
    is_active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [automationsData, funnelsData] = await Promise.all([
        base44.entities.Automation.list('-created_date', 100),
        base44.entities.Funnel.filter({ is_active: true })
      ]);
      setAutomations(automationsData);
      setFunnels(funnelsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredAutomations = automations.filter(a => {
    return !search || a.name?.toLowerCase().includes(search.toLowerCase());
  });

  const handleNew = () => {
    setEditingAutomation(null);
    setFormData({
      name: '',
      description: '',
      trigger_type: 'novo_lead',
      trigger_config: {},
      actions: [{ type: 'enviar_mensagem', config: { message: '' } }],
      is_active: true
    });
    setModalOpen(true);
  };

  const handleEdit = (automation) => {
    setEditingAutomation(automation);
    setFormData({
      name: automation.name || '',
      description: automation.description || '',
      trigger_type: automation.trigger_type || 'novo_lead',
      trigger_config: automation.trigger_config || {},
      actions: automation.actions || [{ type: 'enviar_mensagem', config: {} }],
      is_active: automation.is_active ?? true
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingAutomation) {
        await base44.entities.Automation.update(editingAutomation.id, formData);
      } else {
        await base44.entities.Automation.create(formData);
      }
      loadData();
      setModalOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (automation) => {
    await base44.entities.Automation.update(automation.id, { is_active: !automation.is_active });
    setAutomations(prev => prev.map(a => 
      a.id === automation.id ? { ...a, is_active: !a.is_active } : a
    ));
  };

  const handleDelete = async (automation) => {
    if (confirm('Tem certeza que deseja excluir esta automação?')) {
      await base44.entities.Automation.delete(automation.id);
      loadData();
    }
  };

  const addAction = () => {
    setFormData(prev => ({
      ...prev,
      actions: [...prev.actions, { type: 'enviar_mensagem', config: {} }]
    }));
  };

  const removeAction = (index) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index)
    }));
  };

  const updateAction = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.map((action, i) => 
        i === index ? { ...action, [field]: value } : action
      )
    }));
  };

  const activeCount = automations.filter(a => a.is_active).length;
  const totalExecutions = automations.reduce((sum, a) => sum + (a.executions_count || 0), 0);

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}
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
          <h1 className="text-2xl font-bold text-slate-800">Automações</h1>
          <p className="text-slate-500 mt-1">Automatize ações baseadas em gatilhos</p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Automação
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-violet-100 rounded-lg">
              <Zap className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{automations.length}</p>
              <p className="text-sm text-slate-500">Total de automações</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Play className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{activeCount}</p>
              <p className="text-sm text-slate-500">Ativas</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{totalExecutions}</p>
              <p className="text-sm text-slate-500">Execuções totais</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Buscar automações..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Automations List */}
      <div className="space-y-4">
        {filteredAutomations.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Zap className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>Nenhuma automação encontrada</p>
          </div>
        ) : (
          filteredAutomations.map((automation) => {
            const trigger = triggerConfig[automation.trigger_type] || triggerConfig.novo_lead;
            const TriggerIcon = trigger.icon;

            return (
              <Card key={automation.id} className={cn(!automation.is_active && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <Switch
                        checked={automation.is_active}
                        onCheckedChange={() => handleToggle(automation)}
                      />
                      <div>
                        <h3 className="font-semibold text-slate-800">{automation.name}</h3>
                        {automation.description && (
                          <p className="text-sm text-slate-500 mt-1">{automation.description}</p>
                        )}

                        <div className="flex items-center gap-4 mt-3">
                          {/* Trigger */}
                          <div className="flex items-center gap-2">
                            <Badge className={trigger.color}>
                              <TriggerIcon className="w-3 h-3 mr-1" />
                              {trigger.label}
                            </Badge>
                          </div>

                          <ArrowRight className="w-4 h-4 text-slate-400" />

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            {automation.actions?.map((action, i) => {
                              const actionCfg = actionConfig[action.type] || actionConfig.enviar_mensagem;
                              const ActionIcon = actionCfg.icon;
                              return (
                                <Badge key={i} variant="outline" className="text-xs">
                                  <ActionIcon className="w-3 h-3 mr-1" />
                                  {actionCfg.label}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                          <span>{automation.executions_count || 0} execuções</span>
                          {automation.last_executed_at && (
                            <span>
                              Última: {format(new Date(automation.last_executed_at), "dd/MM/yyyy HH:mm")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(automation)}>
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(automation)}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAutomation ? 'Editar Automação' : 'Nova Automação'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label>Nome *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Boas-vindas ao novo lead"
                required
              />
            </div>

            <div>
              <Label>Descrição</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descrição da automação"
              />
            </div>

            <div>
              <Label>Gatilho (Quando executar)</Label>
              <Select 
                value={formData.trigger_type} 
                onValueChange={(v) => setFormData({ ...formData, trigger_type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(triggerConfig).map(([value, config]) => (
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
              <div className="flex items-center justify-between mb-2">
                <Label>Ações (O que fazer)</Label>
                <Button type="button" variant="outline" size="sm" onClick={addAction}>
                  <Plus className="w-4 h-4 mr-1" />
                  Adicionar
                </Button>
              </div>

              <div className="space-y-3">
                {formData.actions.map((action, index) => (
                  <div key={index} className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1 space-y-2">
                      <Select 
                        value={action.type} 
                        onValueChange={(v) => updateAction(index, 'type', v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(actionConfig).map(([value, config]) => (
                            <SelectItem key={value} value={value}>
                              <div className="flex items-center gap-2">
                                <config.icon className="w-4 h-4" />
                                {config.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {action.type === 'enviar_mensagem' && (
                        <Textarea
                          value={action.config?.message || ''}
                          onChange={(e) => updateAction(index, 'config', { ...action.config, message: e.target.value })}
                          placeholder="Mensagem a enviar..."
                          rows={2}
                        />
                      )}
                    </div>
                    {formData.actions.length > 1 && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removeAction(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(v) => setFormData({ ...formData, is_active: v })}
              />
              <Label>Automação ativa</Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingAutomation ? 'Salvar' : 'Criar Automação'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}