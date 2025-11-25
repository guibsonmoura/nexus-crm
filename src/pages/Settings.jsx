import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Building2, 
  User, 
  Users, 
  Palette, 
  Bell, 
  Shield, 
  Bot,
  Plug,
  MessageSquare,
  Mail,
  Key,
  Save,
  Loader2,
  Plus,
  Trash2,
  Check
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [funnels, setFunnels] = useState([]);
  const [tags, setTags] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [newTag, setNewTag] = useState({ name: '', color: '#3b82f6' });
  const [newReply, setNewReply] = useState({ title: '', content: '', category: 'outro' });

  const [companySettings, setCompanySettings] = useState({
    name: 'Minha Empresa',
    logo_url: '',
    primary_color: '#3b82f6',
    theme: 'light'
  });

  const [aiSettings, setAiSettings] = useState({
    enabled: false,
    personality: 'profissional',
    auto_respond: false,
    greeting_message: 'Olá! Sou o assistente virtual. Como posso ajudar?'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [userData, funnelsData, tagsData, repliesData] = await Promise.all([
        base44.auth.me(),
        base44.entities.Funnel.list(),
        base44.entities.Tag.list(),
        base44.entities.QuickReply.filter({ is_active: true })
      ]);
      setUser(userData);
      setFunnels(funnelsData);
      setTags(tagsData);
      setQuickReplies(repliesData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompany = async () => {
    setSaving(true);
    // Save to user settings
    await base44.auth.updateMe({ company_settings: companySettings });
    setSaving(false);
    toast.success('Configurações salvas!');
  };

  const handleAddTag = async () => {
    if (!newTag.name) return;
    await base44.entities.Tag.create(newTag);
    setNewTag({ name: '', color: '#3b82f6' });
    loadData();
    toast.success('Tag criada!');
  };

  const handleDeleteTag = async (tag) => {
    await base44.entities.Tag.delete(tag.id);
    loadData();
  };

  const handleAddReply = async () => {
    if (!newReply.title || !newReply.content) return;
    await base44.entities.QuickReply.create({ ...newReply, is_active: true });
    setNewReply({ title: '', content: '', category: 'outro' });
    loadData();
    toast.success('Resposta rápida criada!');
  };

  const handleDeleteReply = async (reply) => {
    await base44.entities.QuickReply.delete(reply.id);
    loadData();
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Configurações</h1>
        <p className="text-slate-500 mt-1">Gerencie as configurações do sistema</p>
      </div>

      <Tabs defaultValue="empresa" className="space-y-6">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="empresa">
            <Building2 className="w-4 h-4 mr-2" />
            Empresa
          </TabsTrigger>
          <TabsTrigger value="perfil">
            <User className="w-4 h-4 mr-2" />
            Meu Perfil
          </TabsTrigger>
          <TabsTrigger value="funis">
            <Users className="w-4 h-4 mr-2" />
            Funis
          </TabsTrigger>
          <TabsTrigger value="tags">
            <Palette className="w-4 h-4 mr-2" />
            Tags
          </TabsTrigger>
          <TabsTrigger value="respostas">
            <MessageSquare className="w-4 h-4 mr-2" />
            Respostas Rápidas
          </TabsTrigger>
          <TabsTrigger value="ia">
            <Bot className="w-4 h-4 mr-2" />
            IA
          </TabsTrigger>
        </TabsList>

        {/* Empresa */}
        <TabsContent value="empresa">
          <Card>
            <CardHeader>
              <CardTitle>Dados da Empresa</CardTitle>
              <CardDescription>Configure as informações da sua empresa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Nome da Empresa</Label>
                  <Input
                    value={companySettings.name}
                    onChange={(e) => setCompanySettings({ ...companySettings, name: e.target.value })}
                    placeholder="Nome da empresa"
                  />
                </div>
                <div>
                  <Label>URL do Logo</Label>
                  <Input
                    value={companySettings.logo_url}
                    onChange={(e) => setCompanySettings({ ...companySettings, logo_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Cor Principal</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={companySettings.primary_color}
                      onChange={(e) => setCompanySettings({ ...companySettings, primary_color: e.target.value })}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={companySettings.primary_color}
                      onChange={(e) => setCompanySettings({ ...companySettings, primary_color: e.target.value })}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Tema</Label>
                  <Select 
                    value={companySettings.theme} 
                    onValueChange={(v) => setCompanySettings({ ...companySettings, theme: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Claro</SelectItem>
                      <SelectItem value="dark">Escuro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleSaveCompany} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Salvar Alterações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Perfil */}
        <TabsContent value="perfil">
          <Card>
            <CardHeader>
              <CardTitle>Meu Perfil</CardTitle>
              <CardDescription>Suas informações pessoais</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user?.avatar_url} />
                  <AvatarFallback className="text-2xl bg-blue-100 text-blue-600">
                    {user?.full_name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{user?.full_name}</h3>
                  <p className="text-slate-500">{user?.email}</p>
                  <Badge className="mt-2 capitalize">{user?.role || 'user'}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nome Completo</Label>
                  <Input value={user?.full_name || ''} disabled />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input value={user?.email || ''} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Funis */}
        <TabsContent value="funis">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Funis de Vendas</CardTitle>
                <CardDescription>Configure seus funis e etapas</CardDescription>
              </div>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Funil
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {funnels.map((funnel) => (
                  <div key={funnel.id} className="p-4 border border-slate-200 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold">{funnel.name}</h4>
                        <p className="text-sm text-slate-500">{funnel.stages?.length || 0} etapas</p>
                      </div>
                      <Badge variant={funnel.is_active ? 'default' : 'secondary'}>
                        {funnel.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {funnel.stages?.map((stage, i) => (
                        <Badge 
                          key={stage.id} 
                          variant="outline"
                          style={{ borderColor: stage.color, color: stage.color }}
                        >
                          {stage.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tags */}
        <TabsContent value="tags">
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
              <CardDescription>Crie e gerencie tags para organizar seus leads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-6">
                <Input
                  value={newTag.name}
                  onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                  placeholder="Nome da tag"
                  className="flex-1"
                />
                <Input
                  type="color"
                  value={newTag.color}
                  onChange={(e) => setNewTag({ ...newTag, color: e.target.value })}
                  className="w-16"
                />
                <Button onClick={handleAddTag}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge 
                    key={tag.id}
                    className="group pr-1"
                    style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color }}
                  >
                    {tag.name}
                    <button 
                      onClick={() => handleDeleteTag(tag)}
                      className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Respostas Rápidas */}
        <TabsContent value="respostas">
          <Card>
            <CardHeader>
              <CardTitle>Respostas Rápidas</CardTitle>
              <CardDescription>Modelos de mensagens para agilizar o atendimento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    value={newReply.title}
                    onChange={(e) => setNewReply({ ...newReply, title: e.target.value })}
                    placeholder="Título/Atalho"
                  />
                  <Select 
                    value={newReply.category} 
                    onValueChange={(v) => setNewReply({ ...newReply, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="saudacao">Saudação</SelectItem>
                      <SelectItem value="despedida">Despedida</SelectItem>
                      <SelectItem value="informacao">Informação</SelectItem>
                      <SelectItem value="proposta">Proposta</SelectItem>
                      <SelectItem value="follow_up">Follow-up</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  value={newReply.content}
                  onChange={(e) => setNewReply({ ...newReply, content: e.target.value })}
                  placeholder="Conteúdo da mensagem... Use {nome} para personalizar"
                  rows={3}
                />
                <Button onClick={handleAddReply}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Resposta
                </Button>
              </div>

              <div className="space-y-3">
                {quickReplies.map((reply) => (
                  <div key={reply.id} className="p-4 bg-slate-50 rounded-lg group">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{reply.title}</h4>
                          <Badge variant="outline" className="text-xs">{reply.category}</Badge>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{reply.content}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="opacity-0 group-hover:opacity-100"
                        onClick={() => handleDeleteReply(reply)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* IA */}
        <TabsContent value="ia">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de IA</CardTitle>
              <CardDescription>Configure o assistente virtual inteligente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <Bot className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">Assistente IA Ativo</h4>
                    <p className="text-sm text-slate-500">Ativar respostas automáticas por IA</p>
                  </div>
                </div>
                <Switch
                  checked={aiSettings.enabled}
                  onCheckedChange={(v) => setAiSettings({ ...aiSettings, enabled: v })}
                />
              </div>

              <div>
                <Label>Personalidade do Assistente</Label>
                <Select 
                  value={aiSettings.personality} 
                  onValueChange={(v) => setAiSettings({ ...aiSettings, personality: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="profissional">Profissional</SelectItem>
                    <SelectItem value="amigavel">Amigável</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Mensagem de Boas-vindas</Label>
                <Textarea
                  value={aiSettings.greeting_message}
                  onChange={(e) => setAiSettings({ ...aiSettings, greeting_message: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium">Resposta Automática</h4>
                  <p className="text-sm text-slate-500">IA responde automaticamente novas conversas</p>
                </div>
                <Switch
                  checked={aiSettings.auto_respond}
                  onCheckedChange={(v) => setAiSettings({ ...aiSettings, auto_respond: v })}
                />
              </div>

              <Button>
                <Save className="w-4 h-4 mr-2" />
                Salvar Configurações de IA
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}