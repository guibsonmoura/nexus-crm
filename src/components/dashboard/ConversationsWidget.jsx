import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";

const channelColors = {
  whatsapp: 'bg-green-500',
  instagram: 'bg-gradient-to-tr from-purple-500 to-pink-500',
  messenger: 'bg-blue-500',
  webchat: 'bg-slate-500',
  email: 'bg-yellow-500'
};

export default function ConversationsWidget({ conversations }) {
  const openConversations = conversations.filter(c => c.status === 'aberta');

  const formatTime = (date) => {
    if (!date) return '';
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">Atendimento em Tempo Real</h3>
          <p className="text-sm text-slate-500 mt-0.5">{openConversations.length} conversas abertas</p>
        </div>
        <Link 
          to={createPageUrl('Inbox')}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Abrir Inbox
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
        {openConversations.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p>Nenhuma conversa ativa</p>
          </div>
        ) : (
          openConversations.slice(0, 5).map((conversation) => (
            <Link
              key={conversation.id}
              to={createPageUrl(`Inbox?conversation=${conversation.id}`)}
              className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors"
            >
              <div className="relative">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={conversation.lead_avatar} />
                  <AvatarFallback className="bg-slate-100 text-slate-600">
                    {conversation.lead_name?.charAt(0) || 'L'}
                  </AvatarFallback>
                </Avatar>
                <div className={cn(
                  "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white",
                  channelColors[conversation.channel] || 'bg-slate-500'
                )} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {conversation.lead_name}
                  </p>
                  {conversation.unread_count > 0 && (
                    <Badge className="bg-blue-600 text-white text-xs px-1.5 min-w-[18px] h-[18px] justify-center">
                      {conversation.unread_count}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {conversation.last_message}
                </p>
              </div>

              <span className="text-xs text-slate-400 whitespace-nowrap">
                {formatTime(conversation.last_message_at)}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}