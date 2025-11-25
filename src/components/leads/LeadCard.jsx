import React from 'react';
import { useDraggable } from '@hello-pangea/dnd';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  MoreHorizontal,
  Clock,
  DollarSign
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const temperatureColors = {
  quente: 'bg-red-500',
  morno: 'bg-yellow-500',
  frio: 'bg-blue-500'
};

const sourceIcons = {
  whatsapp: '💬',
  instagram: '📸',
  facebook: '👤',
  email: '✉️',
  indicacao: '🤝',
  manual: '✏️',
  landing_page: '🌐'
};

export default function LeadCard({ lead, index, onClick, onAction }) {
  const formatValue = (value) => {
    if (!value) return null;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatTime = (date) => {
    if (!date) return '';
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
  };

  return (
    <div
      className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <Avatar className="h-9 w-9">
            <AvatarImage src={lead.avatar_url} />
            <AvatarFallback className="bg-slate-100 text-slate-600 text-sm">
              {lead.name?.charAt(0) || 'L'}
            </AvatarFallback>
          </Avatar>
          <div className={cn(
            "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white",
            temperatureColors[lead.temperature] || 'bg-slate-400'
          )} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-medium text-slate-800 truncate">
              {lead.name}
            </h4>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded transition-all">
                  <MoreHorizontal className="w-4 h-4 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.('whatsapp', lead); }}>
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Enviar WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.('call', lead); }}>
                  <Phone className="w-4 h-4 mr-2" />
                  Ligar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.('email', lead); }}>
                  <Mail className="w-4 h-4 mr-2" />
                  Enviar Email
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.('task', lead); }}>
                  <Clock className="w-4 h-4 mr-2" />
                  Criar Tarefa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="text-xs text-slate-500 truncate mt-0.5">
            {lead.phone || lead.email}
          </p>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {lead.source && (
              <span className="text-xs">{sourceIcons[lead.source]}</span>
            )}
            {lead.value && (
              <Badge variant="secondary" className="text-xs bg-emerald-50 text-emerald-700 border-0">
                <DollarSign className="w-3 h-3 mr-0.5" />
                {formatValue(lead.value)}
              </Badge>
            )}
            {lead.tags?.slice(0, 2).map((tag, i) => (
              <Badge key={i} variant="outline" className="text-xs py-0 px-1.5">
                {tag}
              </Badge>
            ))}
          </div>

          {lead.last_contact && (
            <p className="text-xs text-slate-400 mt-2">
              Último contato: {formatTime(lead.last_contact)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}