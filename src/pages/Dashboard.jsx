import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { 
  Users, 
  TrendingUp, 
  MessageSquare, 
  DollarSign, 
  Target, 
  CheckSquare,
  Clock,
  Zap
} from 'lucide-react';
import StatsCard from '../components/dashboard/StatsCard';
import MiniPipeline from '../components/dashboard/MiniPipeline';
import RecentLeads from '../components/dashboard/RecentLeads';
import TasksWidget from '../components/dashboard/TasksWidget';
import ConversationsWidget from '../components/dashboard/ConversationsWidget';
import PerformanceChart from '../components/dashboard/PerformanceChart';
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [leadsData, funnelsData, tasksData, conversationsData, userData] = await Promise.all([
        base44.entities.Lead.list('-created_date', 100),
        base44.entities.Funnel.filter({ is_active: true }),
        base44.entities.Task.filter({ status: 'pendente' }, '-due_date', 20),
        base44.entities.Conversation.filter({ status: 'aberta' }, '-last_message_at', 20),
        base44.auth.me()
      ]);
      
      setLeads(leadsData);
      setFunnels(funnelsData);
      setTasks(tasksData);
      setConversations(conversationsData);
      setUser(userData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (task) => {
    await base44.entities.Task.update(task.id, { 
      status: 'concluida',
      completed_at: new Date().toISOString()
    });
    loadData();
  };

  // Calculate stats
  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.status === 'ganho').length;
  const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : 0;
  const totalValue = leads.reduce((sum, l) => sum + (l.value || 0), 0);
  const avgTicket = wonLeads > 0 ? totalValue / wonLeads : 0;
  const openConversations = conversations.length;
  const pendingTasks = tasks.length;

  // Get active funnel stages
  const activeFunnel = funnels[0];
  const stages = activeFunnel?.stages || [];

  // Mock chart data
  const chartData = [
    { name: 'Seg', leads: 12, conversoes: 3 },
    { name: 'Ter', leads: 19, conversoes: 5 },
    { name: 'Qua', leads: 15, conversoes: 4 },
    { name: 'Qui', leads: 22, conversoes: 7 },
    { name: 'Sex', leads: 28, conversoes: 9 },
    { name: 'Sáb', leads: 8, conversoes: 2 },
    { name: 'Dom', leads: 5, conversoes: 1 },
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-xl lg:col-span-2" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Olá, {user?.full_name?.split(' ')[0] || 'Usuário'}! 👋
          </h1>
          <p className="text-slate-500 mt-1">Aqui está o resumo do seu dia</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total de Leads"
          value={totalLeads}
          subtitle="Este mês"
          icon={Users}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
          trend="up"
          trendValue="+12% vs mês anterior"
        />
        <StatsCard
          title="Taxa de Conversão"
          value={`${conversionRate}%`}
          subtitle={`${wonLeads} vendas fechadas`}
          icon={TrendingUp}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
          trend="up"
          trendValue="+2.5%"
        />
        <StatsCard
          title="Ticket Médio"
          value={formatCurrency(avgTicket)}
          subtitle="Valor por venda"
          icon={DollarSign}
          iconBg="bg-violet-100"
          iconColor="text-violet-600"
        />
        <StatsCard
          title="Atendimentos Abertos"
          value={openConversations}
          subtitle={`${pendingTasks} tarefas pendentes`}
          icon={MessageSquare}
          iconBg="bg-orange-100"
          iconColor="text-orange-600"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2">
          <PerformanceChart 
            data={chartData}
            title="Performance da Semana"
            subtitle="Leads captados vs conversões"
          />
        </div>

        {/* Pipeline */}
        <div>
          <MiniPipeline stages={stages} leads={leads} />
        </div>
      </div>

      {/* Secondary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="lg:col-span-2">
          <RecentLeads leads={leads} />
        </div>

        {/* Tasks */}
        <div>
          <TasksWidget tasks={tasks} onToggleTask={handleToggleTask} />
        </div>
      </div>

      {/* Conversations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ConversationsWidget conversations={conversations} />
        
        {/* Quick Stats */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
          <h3 className="font-semibold text-lg">Meta do Mês</h3>
          <p className="text-blue-100 mt-1 text-sm">Acompanhe seu progresso</p>
          
          <div className="mt-6 space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Leads captados</span>
                <span className="font-semibold">{totalLeads}/100</span>
              </div>
              <div className="h-2 bg-blue-500/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${Math.min(totalLeads, 100)}%` }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Vendas fechadas</span>
                <span className="font-semibold">{wonLeads}/20</span>
              </div>
              <div className="h-2 bg-blue-500/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${Math.min((wonLeads / 20) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Faturamento</span>
                <span className="font-semibold">{formatCurrency(totalValue)}/R$ 50.000</span>
              </div>
              <div className="h-2 bg-blue-500/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${Math.min((totalValue / 50000) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}