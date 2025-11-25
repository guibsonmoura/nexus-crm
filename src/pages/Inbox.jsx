import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Filter, 
  MessageSquare,
  Users,
  Bot,
  Inbox as InboxIcon,
  RefreshCw
} from 'lucide-react';
import { cn } from "@/lib/utils";
import ConversationList from '../components/inbox/ConversationList';
import ChatWindow from '../components/inbox/ChatWindow';
import { Skeleton } from "@/components/ui/skeleton";

export default function Inbox() {
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
    loadUser();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (e) {}
  };

  const loadData = async () => {
    try {
      const [conversationsData, quickRepliesData] = await Promise.all([
        base44.entities.Conversation.list('-last_message_at', 100),
        base44.entities.QuickReply.filter({ is_active: true })
      ]);
      setConversations(conversationsData);
      setQuickReplies(quickRepliesData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const messagesData = await base44.entities.Message.filter(
        { conversation_id: conversationId },
        'created_date',
        100
      );
      setMessages(messagesData);

      // Mark as read
      if (selectedConversation?.unread_count > 0) {
        await base44.entities.Conversation.update(conversationId, { unread_count: 0 });
        setConversations(prev => prev.map(c => 
          c.id === conversationId ? { ...c, unread_count: 0 } : c
        ));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (content) => {
    if (!selectedConversation) return;

    const messageData = {
      conversation_id: selectedConversation.id,
      lead_id: selectedConversation.lead_id,
      direction: 'outbound',
      sender_type: 'agent',
      sender_name: user?.full_name || 'Atendente',
      content,
      channel: selectedConversation.channel,
      status: 'enviada'
    };

    // Optimistic update
    const tempMessage = { ...messageData, id: 'temp-' + Date.now(), created_date: new Date().toISOString() };
    setMessages(prev => [...prev, tempMessage]);

    try {
      const newMessage = await base44.entities.Message.create(messageData);
      setMessages(prev => prev.map(m => m.id === tempMessage.id ? newMessage : m));

      // Update conversation
      await base44.entities.Conversation.update(selectedConversation.id, {
        last_message: content,
        last_message_at: new Date().toISOString()
      });

      setConversations(prev => prev.map(c => 
        c.id === selectedConversation.id 
          ? { ...c, last_message: content, last_message_at: new Date().toISOString() }
          : c
      ));
    } catch (e) {
      console.error(e);
      setMessages(prev => prev.filter(m => m.id !== tempMessage.id));
    }
  };

  const filteredConversations = conversations.filter(c => {
    if (!search) return true;
    return c.lead_name?.toLowerCase().includes(search.toLowerCase()) ||
           c.lead_phone?.includes(search);
  });

  const counts = {
    all: conversations.length,
    unread: conversations.filter(c => c.unread_count > 0).length,
    unassigned: conversations.filter(c => !c.assigned_to).length,
    bot: conversations.filter(c => c.is_bot_active).length
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex">
        <div className="w-80 border-r">
          <Skeleton className="h-full" />
        </div>
        <div className="flex-1">
          <Skeleton className="h-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-white">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-lg font-bold text-slate-800">Atendimento</h1>
            <Button variant="ghost" size="icon" onClick={loadData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar conversas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="p-2 border-b border-slate-100">
          <Tabs value={filter} onValueChange={setFilter} className="w-full">
            <TabsList className="w-full grid grid-cols-4 h-9">
              <TabsTrigger value="all" className="text-xs relative">
                <InboxIcon className="w-3.5 h-3.5" />
                {counts.all > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 text-[10px] bg-slate-500">
                    {counts.all}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="unread" className="text-xs relative">
                <MessageSquare className="w-3.5 h-3.5" />
                {counts.unread > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 text-[10px] bg-blue-600">
                    {counts.unread}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="unassigned" className="text-xs relative">
                <Users className="w-3.5 h-3.5" />
                {counts.unassigned > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 text-[10px] bg-orange-500">
                    {counts.unassigned}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="bot" className="text-xs relative">
                <Bot className="w-3.5 h-3.5" />
                {counts.bot > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 text-[10px] bg-violet-500">
                    {counts.bot}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          <ConversationList
            conversations={filteredConversations}
            selectedId={selectedConversation?.id}
            onSelect={setSelectedConversation}
            filter={filter}
          />
        </div>
      </div>

      {/* Chat Window */}
      <ChatWindow
        conversation={selectedConversation}
        messages={messages}
        onSendMessage={handleSendMessage}
        quickReplies={quickReplies}
        currentUser={user}
      />
    </div>
  );
}