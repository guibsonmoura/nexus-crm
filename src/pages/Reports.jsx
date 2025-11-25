import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  MessageSquare,
  Target,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [leadsData, conversationsData, tasksData, campaignsData, funnelsData] = await Promise.all([
        base44.entities.Lead.list('-created_date', 500),
        base44.entities.Conversation.list('-created_date', 500),
        base44.entities.Task.list('-created_date', 500),
        base44.entities.Campaign.list('-created_date', 100),
        base44.entities.Funnel.filter({ is_active: true })
      ]);
      setLeads(leadsData);
      setConversations(conversationsData);
      setTasks(tasksData);
      setCampaigns(campaignsData);
      setFunnels(funnelsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.status === 'ganho').length;
  const lostLeads = leads.filter(l => l.status === 'perdido').length;
  const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : 0;
  const totalRevenue = leads.filter(l => l.status === 'ganho').reduce((sum, l) => sum + (l.value || 0), 0);
  const avgTicket = wonLeads > 0 ? totalRevenue / wonLeads : 0;

  // Leads by source
  const leadsBySource = leads.reduce((acc, lead) => {
    const source = lead.source || 'outro';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});

  const sourceData = Object.entries(leadsBySource).map(([name, value]) => ({
    name: name.replace('_', ' '),
    value
  }));

  // Leads by temperature
  const leadsByTemp = leads.reduce((acc, lead) => {
    const temp = lead.temperature || 'morno';
    acc[temp] = (acc[temp] || 0) + 1;
    return acc;
  }, {});

  const tempData = [
    { name: 'Quente', value: leadsByTemp.quente || 0, color: '#ef4444' },
    { name: 'Morno', value: leadsByTemp.morno || 0, color: '#f59e0b' },
    { name: 'Frio', value: leadsByTemp.frio || 0, color: '#3b82f6' }
  ];

  // Funnel conversion data
  const activeFunnel = funnels[0];
  const funnelData = activeFunnel?.stages?.map(stage => {
    const count = leads.filter(l => l.stage_id === stage.id).length;
    const value = leads.filter(l => l.stage_id === stage.id).reduce((sum, l) => sum + (l.value || 0), 0);
    return {
      name: stage.name,
      leads: count,
      valor: value,
      color: stage.color
    };
  }) || [];

  // Weekly trend (mock data)
  const weeklyData = [
    { name: 'Seg', leads: 12, conversoes: 3, valor: 15000 },
    { name: 'Ter', leads: 19, conversoes: 5, valor: 25000 },
    { name: 'Qua', leads: 15, conversoes: 4, valor: 18000 },
    { name: 'Qui', leads: 22, conversoes: 7, valor: 35000 },
    { name: 'Sex', leads: 28, conversoes: 9, valor: 42000 },
    { name: 'Sáb', leads: 8, conversoes: 2, valor: 8000 },
    { name: 'Dom', leads: 5, conversoes: 1, valor: 5000 },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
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
          <h1 className="text-2xl font-bold text-slate-800">Relatórios</h1>
          <p className="text-slate-500 mt-1">Análise de performance e métricas</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 dias</SelectItem>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
            <SelectItem value="90">Últimos 90 dias</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total de Leads</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{totalLeads}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600">
                  <ArrowUpRight className="w-4 h-4" />
                  <span>+12% vs período anterior</span>
                </div>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Taxa de Conversão</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{conversionRate}%</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600">
                  <ArrowUpRight className="w-4 h-4" />
                  <span>+2.5% vs período anterior</span>
                </div>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Target className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Receita Total</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{formatCurrency(totalRevenue)}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600">
                  <ArrowUpRight className="w-4 h-4" />
                  <span>+18% vs período anterior</span>
                </div>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Ticket Médio</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{formatCurrency(avgTicket)}</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-red-500">
                  <ArrowDownRight className="w-4 h-4" />
                  <span>-5% vs período anterior</span>
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-xl">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="vendas" className="space-y-6">
        <TabsList>
          <TabsTrigger value="vendas">Vendas</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="atendimento">Atendimento</TabsTrigger>
          <TabsTrigger value="campanhas">Campanhas</TabsTrigger>
        </TabsList>

        <TabsContent value="vendas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Evolução de Receita</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient id="colorValor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v) => `R$ ${v/1000}k`} />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Area 
                        type="monotone" 
                        dataKey="valor" 
                        name="Valor"
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        fill="url(#colorValor)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Funnel Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Performance do Funil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} width={100} />
                      <Tooltip />
                      <Bar dataKey="leads" name="Leads" radius={[0, 4, 4, 0]}>
                        {funnelData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Leads by Source */}
            <Card>
              <CardHeader>
                <CardTitle>Leads por Origem</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {sourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Leads by Temperature */}
            <Card>
              <CardHeader>
                <CardTitle>Temperatura dos Leads</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tempData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="Leads" radius={[4, 4, 0, 0]}>
                        {tempData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Leads Trend */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Captação de Leads vs Conversões</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="leads" name="Leads" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
                      <Line type="monotone" dataKey="conversoes" name="Conversões" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="atendimento" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-5 text-center">
                <MessageSquare className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-3xl font-bold text-slate-800">{conversations.length}</p>
                <p className="text-sm text-slate-500">Total de Conversas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <Clock className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <p className="text-3xl font-bold text-slate-800">~5min</p>
                <p className="text-sm text-slate-500">Tempo Médio de Resposta</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-3xl font-bold text-slate-800">92%</p>
                <p className="text-sm text-slate-500">Taxa de Resolução</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campanhas" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-slate-800">{campaigns.length}</p>
                <p className="text-sm text-slate-500">Campanhas Criadas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-slate-800">
                  {campaigns.reduce((sum, c) => sum + (c.sent_count || 0), 0)}
                </p>
                <p className="text-sm text-slate-500">Mensagens Enviadas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-slate-800">
                  {campaigns.reduce((sum, c) => sum + (c.delivered_count || 0), 0)}
                </p>
                <p className="text-sm text-slate-500">Entregues</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-slate-800">
                  {campaigns.reduce((sum, c) => sum + (c.replied_count || 0), 0)}
                </p>
                <p className="text-sm text-slate-500">Respostas</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}