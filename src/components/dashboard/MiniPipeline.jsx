import React from 'react';
import { cn } from "@/lib/utils";

export default function MiniPipeline({ stages, leads }) {
  const getLeadsByStage = (stageId) => {
    return leads.filter(l => l.stage_id === stageId);
  };

  const getTotalValue = (stageId) => {
    const stageLeads = getLeadsByStage(stageId);
    return stageLeads.reduce((sum, l) => sum + (l.value || 0), 0);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const totalLeads = leads.length;

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-800">Pipeline de Vendas</h3>
        <p className="text-sm text-slate-500 mt-0.5">{totalLeads} leads ativos</p>
      </div>
      
      <div className="p-4">
        <div className="space-y-3">
          {stages.map((stage, index) => {
            const count = getLeadsByStage(stage.id).length;
            const value = getTotalValue(stage.id);
            const percentage = totalLeads > 0 ? (count / totalLeads) * 100 : 0;
            
            return (
              <div key={stage.id} className="group">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: stage.color || '#6366f1' }}
                    />
                    <span className="text-sm font-medium text-slate-700">{stage.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">{formatCurrency(value)}</span>
                    <span className="text-sm font-semibold text-slate-800 w-6 text-right">{count}</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: stage.color || '#6366f1'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}