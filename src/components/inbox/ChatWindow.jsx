import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Send, 
  Paperclip, 
  Smile, 
  MoreVertical, 
  Phone, 
  Video,
  Bot,
  User,
  Check,
  CheckCheck,
  Clock,
  Image,
  File,
  Mic,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";

const statusIcons = {
  enviando: Clock,
  enviada: Check,
  entregue: CheckCheck,
  lida: CheckCheck,
  erro: Clock
};

export default function ChatWindow({ 
  conversation, 
  messages, 
  onSendMessage, 
  onLoadMore,
  quickReplies,
  currentUser
}) {
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    
    setSending(true);
    try {
      await onSendMessage(newMessage);
      setNewMessage('');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === '/') {
      setShowQuickReplies(true);
    }
  };

  const insertQuickReply = (reply) => {
    let content = reply.content;
    // Replace variables
    content = content.replace('{nome}', conversation?.lead_name || '');
    setNewMessage(content);
    setShowQuickReplies(false);
    textareaRef.current?.focus();
  };

  const formatMessageTime = (date) => {
    if (!date) return '';
    return format(new Date(date), "HH:mm", { locale: ptBR });
  };

  const formatMessageDate = (date) => {
    if (!date) return '';
    return format(new Date(date), "dd 'de' MMMM", { locale: ptBR });
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-600">Selecione uma conversa</h3>
          <p className="text-sm text-slate-400 mt-1">Escolha uma conversa para começar</p>
        </div>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatMessageDate(message.created_date);
    if (!groups[date]) groups[date] = [];
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex-shrink-0 px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={conversation.lead_avatar} />
            <AvatarFallback className="bg-slate-100">
              {conversation.lead_name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-800">{conversation.lead_name}</h3>
              {conversation.is_bot_active && (
                <Badge className="bg-violet-100 text-violet-700 text-xs">
                  <Bot className="w-3 h-3 mr-1" />
                  Bot ativo
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500">{conversation.lead_phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon">
            <Phone className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Video className="w-4 h-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Ver perfil do lead</DropdownMenuItem>
              <DropdownMenuItem>Transferir conversa</DropdownMenuItem>
              <DropdownMenuItem>Ativar/Desativar bot</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Arquivar conversa</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f0f2f5]">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date}>
            <div className="flex justify-center mb-4">
              <span className="px-3 py-1 bg-white rounded-full text-xs text-slate-500 shadow-sm">
                {date}
              </span>
            </div>
            {dateMessages.map((message) => {
              const isOutbound = message.direction === 'outbound';
              const StatusIcon = statusIcons[message.status] || Check;
              
              return (
                <div 
                  key={message.id}
                  className={cn(
                    "flex gap-2",
                    isOutbound ? "justify-end" : "justify-start"
                  )}
                >
                  {!isOutbound && (
                    <Avatar className="h-7 w-7 flex-shrink-0">
                      <AvatarImage src={conversation.lead_avatar} />
                      <AvatarFallback className="text-xs">
                        {conversation.lead_name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className={cn(
                    "max-w-[70%] rounded-2xl px-4 py-2 shadow-sm",
                    isOutbound 
                      ? "bg-[#dcf8c6] rounded-tr-sm" 
                      : "bg-white rounded-tl-sm"
                  )}>
                    {message.sender_type === 'bot' && (
                      <div className="flex items-center gap-1 mb-1">
                        <Bot className="w-3 h-3 text-violet-500" />
                        <span className="text-xs text-violet-500 font-medium">Assistente IA</span>
                      </div>
                    )}
                    
                    {message.media_url && (
                      <div className="mb-2">
                        {message.message_type === 'image' ? (
                          <img 
                            src={message.media_url} 
                            alt="Imagem" 
                            className="rounded-lg max-w-full"
                          />
                        ) : (
                          <a 
                            href={message.media_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2 bg-slate-100 rounded-lg"
                          >
                            <File className="w-4 h-4" />
                            <span className="text-sm text-blue-600">Ver arquivo</span>
                          </a>
                        )}
                      </div>
                    )}
                    
                    <p className="text-sm text-slate-800 whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                    
                    <div className={cn(
                      "flex items-center gap-1 mt-1",
                      isOutbound ? "justify-end" : "justify-start"
                    )}>
                      <span className="text-[10px] text-slate-500">
                        {formatMessageTime(message.created_date)}
                      </span>
                      {isOutbound && (
                        <StatusIcon className={cn(
                          "w-3 h-3",
                          message.status === 'lida' ? "text-blue-500" : "text-slate-400"
                        )} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies Popup */}
      {showQuickReplies && quickReplies.length > 0 && (
        <div className="absolute bottom-24 left-4 right-4 bg-white rounded-lg shadow-lg border border-slate-200 max-h-48 overflow-y-auto z-10">
          <div className="p-2 border-b border-slate-100">
            <span className="text-xs text-slate-500">Respostas rápidas</span>
          </div>
          {quickReplies.map((reply) => (
            <button
              key={reply.id}
              onClick={() => insertQuickReply(reply)}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
            >
              <p className="text-sm font-medium text-slate-700">{reply.title}</p>
              <p className="text-xs text-slate-500 truncate">{reply.content}</p>
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex-shrink-0 p-3 bg-white border-t border-slate-200">
        <div className="flex items-end gap-2">
          <Button variant="ghost" size="icon" className="flex-shrink-0">
            <Smile className="w-5 h-5 text-slate-500" />
          </Button>
          <Button variant="ghost" size="icon" className="flex-shrink-0">
            <Paperclip className="w-5 h-5 text-slate-500" />
          </Button>
          
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite uma mensagem... (/ para respostas rápidas)"
              className="min-h-[40px] max-h-32 resize-none pr-12"
              rows={1}
            />
          </div>

          {newMessage.trim() ? (
            <Button 
              onClick={handleSend} 
              disabled={sending}
              className="flex-shrink-0 bg-blue-600 hover:bg-blue-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <Mic className="w-5 h-5 text-slate-500" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}