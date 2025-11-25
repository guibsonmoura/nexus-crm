import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  MoreHorizontal, 
  MessageSquare, 
  Phone, 
  DollarSign,
  Settings,
  Filter
} from 'lucide-react';
import { cn } from "@/lib/utils";
import LeadModal from '../components/leads/LeadModal';
import { Skeleton } from "@/components/ui/skeleton";

const temperatureIndicators = {
  quente: 'bg-red-500',
  morno: 'bg-yellow-500',
  frio: 'bg-blue-500'
};

export default function Pipeline() {
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [selectedFunnel, setSelectedFunnel] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [leadsData, funnelsData] = await Promise.all([
        base44.entities.Lead.list('-created_date', 500),
        base44.entities.Funnel.filter({ is_active: true })
      ]);
      setLeads(leadsData);
      setFunnels(funnelsData);
      if (funnelsData.length > 0 && !selectedFunnel) {
        setSelectedFunnel(funnelsData[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const { draggableId, destination } = result;
    const newStageId = destination.droppableId;
    const lead = leads.find(l => l.id === draggableId);
    
    if (!lead || lead.stage_id === newStageId) return;

    const newStage = selectedFunnel?.stages?.find(s => s.id === newStageId);
    
    // Optimistic update
    setLeads(prev => prev.map(l => 
      l.id === draggableId 
        ? { ...l, stage_id: newStageId, stage_name: newStage?.name }
        : l
    ));

    try {
      await base44.entities.Lead.update(lead.id, {
        stage_id: newStageId,
        stage_name: newStage?.name,
        stage_entered_at: new Date().toISOString(),
        status: newStage?.is_won ? 'ganho' : newStage?.is_lost ? 'perdido' : lead.status
      });

      // Create activity
      await base44.entities.Activity.create({
        lead_id: lead.id,
        type: 'etapa_mudada',
        title: `Lead movido para ${newStage?.name}`,
        description: `Movido de "${lead.stage_name}" para "${newStage?.name}"`
      });
    } catch (e) {
      console.error(e);
      loadData(); // Revert on error
    }
  };

  const getLeadsByStage = (stageId) => {
    return leads.filter(l => l.stage_id === stageId && l.funnel_id === selectedFunnel?.id);
  };

  const getStageValue = (stageId) => {
    return getLeadsByStage(stageId).reduce((sum, l) => sum + (l.value || 0), 0);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value);
  };

  const handleNewLead = (stageId) => {
    setEditingLead(null);
    setModalOpen(true);
  };

  const handleEditLead = (lead) => {
    setEditingLead(lead);
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-4 overflow-x-auto">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-96 w-72 flex-shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  const stages = selectedFunnel?.stages || [];

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 p-4 bg-white border-b border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-800">Pipeline</h1>
            <Select 
              value={selectedFunnel?.id} 
              onValueChange={(id) => setSelectedFunnel(funnels.find(f => f.id === id))}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Selecione o funil" />
              </SelectTrigger>
              <SelectContent>
                {funnels.map(f => (
                  <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Configurar
            </Button>
            <Button size="sm" onClick={() => handleNewLead()}>
              <Plus className="w-4 h-4 mr-2" />
              Novo Lead
            </Button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-4 bg-slate-100">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 h-full">
            {stages.map((stage, index) => {
              const stageLeads = getLeadsByStage(stage.id);
              const stageValue = getStageValue(stage.id);

              return (
                <div 
                  key={stage.id}
                  className="flex-shrink-0 w-72 flex flex-col bg-slate-50 rounded-xl"
                >
                  {/* Stage Header */}
                  <div className="p-3 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: stage.color || '#6366f1' }}
                        />
                        <h3 className="font-semibold text-slate-800 text-sm">{stage.name}</h3>
                        <Badge variant="secondary" className="text-xs bg-white">
                          {stageLeads.length}
                        </Badge>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => handleNewLead(stage.id)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatCurrency(stageValue)}
                    </p>
                  </div>

                  {/* Stage Cards */}
                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn(
                          "flex-1 p-2 space-y-2 overflow-y-auto min-h-[200px]",
                          snapshot.isDraggingOver && "bg-blue-50"
                        )}
                      >
                        {stageLeads.map((lead, leadIndex) => (
                          <Draggable key={lead.id} draggableId={lead.id} index={leadIndex}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={cn(
                                  "bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group",
                                  snapshot.isDragging && "shadow-lg rotate-2"
                                )}
                                onClick={() => handleEditLead(lead)}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="relative flex-shrink-0">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage src={lead.avatar_url} />
                                      <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">
                                        {lead.name?.charAt(0) || 'L'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className={cn(
                                      "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white",
                                      temperatureIndicators[lead.temperature] || 'bg-slate-400'
                                    )} />
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <h4 className="text-sm font-medium text-slate-800 truncate">
                                        {lead.name}
                                      </h4>
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                          <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded">
                                            <MoreHorizontal className="w-3.5 h-3.5 text-slate-400" />
                                          </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-40">
                                          <DropdownMenuItem asChild>
                                            <Link to={createPageUrl(`LeadDetail?id=${lead.id}`)}>
                                              Ver detalhes
                                            </Link>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem>
                                            <MessageSquare className="w-3.5 h-3.5 mr-2" />
                                            WhatsApp
                                          </DropdownMenuItem>
                                          <DropdownMenuItem>
                                            <Phone className="w-3.5 h-3.5 mr-2" />
                                            Ligar
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </div>

                                    <p className="text-xs text-slate-500 truncate">
                                      {lead.phone || lead.email}
                                    </p>

                                    {lead.value && (
                                      <div className="flex items-center gap-1 mt-2">
                                        <DollarSign className="w-3 h-3 text-emerald-600" />
                                        <span className="text-xs font-medium text-emerald-700">
                                          {formatCurrency(lead.value)}
                                        </span>
                                      </div>
                                    )}

                                    {lead.tags?.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-2">
                                        {lead.tags.slice(0, 2).map((tag, i) => (
                                          <Badge key={i} variant="outline" className="text-xs py-0 px-1">
                                            {tag}
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </div>

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        lead={editingLead}
        funnels={funnels}
        onSave={loadData}
      />
    </div>
  );
}