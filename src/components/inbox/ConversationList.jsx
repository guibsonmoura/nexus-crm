import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { Bot } from 'lucide-react';

const channelColors = {
  whatsapp: 'bg-green-500',
  instagram: 'bg-gradient-to-tr from-purple-500 to-pink-500',
  messenger: 'bg-blue-500',
  webchat: 'bg-slate-500',
  email: 'bg-yellow-500'
};

const channelIcons = {
  whatsapp: '💬',
  instagram: '📸',
  messenger: '💭',
  webchat: '🌐',
  email: '✉️'
};

export default function ConversationList({ 
  conversations, 
  selectedId, 
  onSelect,
  filter 
}) {
  const filteredConversations = conversations.filter(c => {
    if (filter === 'unread') return c.unread_count > 0;
    if (filter === 'unassigned') return !c.assigned_to;
    if (filter === 'bot') return c.is_bot_active;
    return true;
  });

  const formatTime = (date) => {
    if (!date) return '';
    return formatDistanceToNow(new Date(date), { addSuffix: false, locale: ptBR });
  };

  return (
    <div className="divide-y divide-slate-100">
      {filteredConversations.length === 0 ? (
        <div className="p-8 text-center text-slate-500">
          <p>Nenhuma conversa encontrada</p>
        </div>
      ) : (
        filteredConversations.map((conversation) => (
          <button
            key={conversation.id}
            onClick={() => onSelect(conversation)}
            className={cn(
              "w-full flex items-start gap-3 p-3 text-left hover:bg-slate-50 transition-colors",
              selectedId === conversation.id && "bg-blue-50 hover:bg-blue-50"
            )}
          >
            <div className="relative flex-shrink-0">
              <Avatar className="h-11 w-11">
                <AvatarImage src={conversation.lead_avatar} />
                <AvatarFallback className="bg-slate-100 text-slate-600">
                  {conversation.lead_name?.charAt(0) || 'L'}
                </AvatarFallback>
              </Avatar>
              <div className={cn(
                "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center text-[8px]",
                channelColors[conversation.channel] || 'bg-slate-500'
              )}>
                <span className="text-white">{channelIcons[conversation.channel]?.charAt(0)}</span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <p className={cn(
                    "text-sm truncate",
                    conversation.unread_count > 0 ? "font-semibold text-slate-900" : "font-medium text-slate-700"
                  )}>
                    {conversation.lead_name}
                  </p>
                  {conversation.is_bot_active && (
                    <Bot className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                  )}
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0">
                  {formatTime(conversation.last_message_at)}
                </span>
              </div>
              
              <p className={cn(
                "text-xs mt-0.5 line-clamp-1",
                conversation.unread_count > 0 ? "text-slate-700" : "text-slate-500"
              )}>
                {conversation.last_message}
              </p>

              <div className="flex items-center gap-2 mt-1.5">
                {conversation.unread_count > 0 && (
                  <Badge className="bg-blue-600 text-white text-xs px-1.5 h-5 min-w-[20px] justify-center">
                    {conversation.unread_count}
                  </Badge>
                )}
                {conversation.priority === 'urgente' && (
                  <Badge className="bg-red-100 text-red-700 text-xs">Urgente</Badge>
                )}
                {conversation.tags?.slice(0, 1).map((tag, i) => (
                  <Badge key={i} variant="outline" className="text-xs py-0">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  );
}