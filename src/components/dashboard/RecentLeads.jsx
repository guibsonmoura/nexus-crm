import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, MessageSquare, Phone, Mail } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";

const sourceIcons = {
  whatsapp: MessageSquare,
  instagram: MessageSquare,
  facebook: MessageSquare,
  email: Mail,
  indicacao: Phone,
  manual: Phone,
  landing_page: Mail
};

const sourceColors = {
  whatsapp: 'bg-green-100 text-green-700',
  instagram: 'bg-pink-100 text-pink-700',
  facebook: 'bg-blue-100 text-blue-700',
  email: 'bg-yellow-100 text-yellow-700',
  indicacao: 'bg-purple-100 text-purple-700',
  manual: 'bg-slate-100 text-slate-700',
  landing_page: 'bg-cyan-100 text-cyan-700'
};

const temperatureColors = {
  quente: 'bg-red-500',
  morno: 'bg-yellow-500',
  frio: 'bg-blue-500'
};

export default function RecentLeads({ leads }) {
  const formatDate = (date) => {
    if (!date) return '';
    return format(new Date(date), "dd MMM, HH:mm", { locale: ptBR });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">Leads Recentes</h3>
          <p className="text-sm text-slate-500 mt-0.5">Últimas captações</p>
        </div>
        <Link 
          to={createPageUrl('Leads')}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Ver todos
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {leads.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <p>Nenhum lead recente</p>
          </div>
        ) : (
          leads.slice(0, 5).map((lead) => {
            const SourceIcon = sourceIcons[lead.source] || MessageSquare;
            return (
              <Link
                key={lead.id}
                to={createPageUrl(`LeadDetail?id=${lead.id}`)}
                className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors"
              >
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={lead.avatar_url} />
                    <AvatarFallback className="bg-slate-100 text-slate-600">
                      {lead.name?.charAt(0) || 'L'}
                    </AvatarFallback>
                  </Avatar>
                  <div className={cn(
                    "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white",
                    temperatureColors[lead.temperature] || 'bg-slate-400'
                  )} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{lead.name}</p>
                  <p className="text-xs text-slate-500 truncate">{lead.phone || lead.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge className={cn("text-xs", sourceColors[lead.source] || 'bg-slate-100 text-slate-700')}>
                    <SourceIcon className="w-3 h-3 mr-1" />
                    {lead.source}
                  </Badge>
                </div>

                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {formatDate(lead.created_date)}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}