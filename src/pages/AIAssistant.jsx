import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Send, 
  Loader2, 
  Sparkles,
  MessageSquare,
  FileText,
  Users,
  TrendingUp,
  Zap,
  Copy,
  Check
} from 'lucide-react';
import { cn } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';

const quickPrompts = [
  {
    icon: MessageSquare,
    title: 'Gerar mensagem de follow-up',
    prompt: 'Crie uma mensagem de follow-up profissional para um lead que não responde há 3 dias. Tom amigável mas direto.',
    color: 'bg-blue-100 text-blue-700'
  },
  {
    icon: FileText,
    title: 'Criar proposta comercial',
    prompt: 'Gere um modelo de proposta comercial profissional para apresentar serviços de consultoria.',
    color: 'bg-green-100 text-green-700'
  },
  {
    icon: Users,
    title: 'Qualificar lead',
    prompt: 'Quais perguntas devo fazer para qualificar um lead interessado em serviços de marketing digital?',
    color: 'bg-purple-100 text-purple-700'
  },
  {
    icon: TrendingUp,
    title: 'Análise de vendas',
    prompt: 'Quais são as melhores práticas para aumentar a taxa de conversão de leads em vendas?',
    color: 'bg-orange-100 text-orange-700'
  },
  {
    icon: Zap,
    title: 'Automação sugerida',
    prompt: 'Sugira automações que podem melhorar meu processo de vendas e atendimento.',
    color: 'bg-cyan-100 text-cyan-700'
  }
];

export default function AIAssistant() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);

  const handleSubmit = async (customPrompt) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;

    setLoading(true);
    setResponse('');

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Você é um assistente de CRM especializado em vendas, atendimento ao cliente e gestão de leads. Responda de forma profissional, prática e objetiva. 

Solicitação: ${finalPrompt}`,
        add_context_from_internet: false
      });

      setResponse(result);
      setHistory(prev => [...prev, { prompt: finalPrompt, response: result }]);
      setPrompt('');
    } catch (e) {
      console.error(e);
      setResponse('Desculpe, ocorreu um erro ao processar sua solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQuickPrompt = (quickPrompt) => {
    setPrompt(quickPrompt.prompt);
    handleSubmit(quickPrompt.prompt);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl mb-4">
          <Bot className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Assistente IA</h1>
        <p className="text-slate-500 mt-1">
          Seu assistente inteligente para vendas, atendimento e gestão de leads
        </p>
      </div>

      {/* Quick Prompts */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 mb-3">Sugestões rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleQuickPrompt(qp)}
              className={cn(
                "flex flex-col items-center gap-2 p-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all text-center",
                loading && "opacity-50 pointer-events-none"
              )}
            >
              <div className={cn("p-2 rounded-lg", qp.color)}>
                <qp.icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-medium text-slate-700 line-clamp-2">{qp.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Faça uma pergunta ou peça ajuda com vendas, atendimento, leads..."
              rows={4}
              className="resize-none"
              disabled={loading}
            />
            <div className="flex justify-end">
              <Button 
                onClick={() => handleSubmit()} 
                disabled={loading || !prompt.trim()}
                className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Enviar
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Response */}
      {response && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-violet-600" />
              <CardTitle className="text-base">Resposta</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-green-600" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm prose-slate max-w-none">
              <ReactMarkdown>{response}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && !response && (
        <Card>
          <CardContent className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500 mx-auto mb-4" />
            <p className="text-slate-500">Processando sua solicitação...</p>
          </CardContent>
        </Card>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-slate-700">Histórico recente</h3>
          {history.slice(-3).reverse().map((item, i) => (
            <Card key={i} className="opacity-70 hover:opacity-100 transition-opacity">
              <CardContent className="p-4">
                <p className="text-sm text-slate-600 line-clamp-2 mb-2">{item.prompt}</p>
                <Badge variant="outline" className="text-xs">
                  Respondido
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}