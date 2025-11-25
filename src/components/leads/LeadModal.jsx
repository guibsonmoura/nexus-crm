import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Loader2 } from 'lucide-react';

const sources = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'landing_page', label: 'Landing Page' },
  { value: 'indicacao', label: 'Indicação' },
  { value: 'manual', label: 'Manual' },
  { value: 'email', label: 'E-mail' },
];

const temperatures = [
  { value: 'quente', label: '🔥 Quente' },
  { value: 'morno', label: '🌤️ Morno' },
  { value: 'frio', label: '❄️ Frio' },
];

export default function LeadModal({ open, onClose, lead, funnels, onSave }) {
  const [loading, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    source: 'manual',
    temperature: 'morno',
    funnel_id: '',
    stage_id: '',
    stage_name: '',
    value: '',
    notes: '',
    company: '',
    city: '',
    tags: []
  });

  useEffect(() => {
    if (lead) {
      setFormData({
        ...lead,
        value: lead.value || '',
        tags: lead.tags || []
      });
    } else {
      // Set default funnel and stage
      if (funnels.length > 0) {
        const defaultFunnel = funnels[0];
        const defaultStage = defaultFunnel.stages?.[0];
        setFormData(prev => ({
          ...prev,
          funnel_id: defaultFunnel.id,
          stage_id: defaultStage?.id || '',
          stage_name: defaultStage?.name || ''
        }));
      }
    }
  }, [lead, funnels, open]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFunnelChange = (funnelId) => {
    const funnel = funnels.find(f => f.id === funnelId);
    const firstStage = funnel?.stages?.[0];
    setFormData(prev => ({
      ...prev,
      funnel_id: funnelId,
      stage_id: firstStage?.id || '',
      stage_name: firstStage?.name || ''
    }));
  };

  const handleStageChange = (stageId) => {
    const funnel = funnels.find(f => f.id === formData.funnel_id);
    const stage = funnel?.stages?.find(s => s.id === stageId);
    setFormData(prev => ({
      ...prev,
      stage_id: stageId,
      stage_name: stage?.name || ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const data = {
      ...formData,
      value: formData.value ? parseFloat(formData.value) : null,
      stage_entered_at: lead?.stage_id !== formData.stage_id ? new Date().toISOString() : formData.stage_entered_at
    };

    try {
      if (lead?.id) {
        await base44.entities.Lead.update(lead.id, data);
      } else {
        await base44.entities.Lead.create(data);
      }
      onSave?.();
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const selectedFunnel = funnels.find(f => f.id === formData.funnel_id);
  const stages = selectedFunnel?.stages || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lead ? 'Editar Lead' : 'Novo Lead'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Nome completo"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Telefone/WhatsApp</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>

            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="email@exemplo.com"
              />
            </div>

            <div>
              <Label>Origem</Label>
              <Select value={formData.source} onValueChange={(v) => handleChange('source', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sources.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Temperatura</Label>
              <Select value={formData.temperature} onValueChange={(v) => handleChange('temperature', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {temperatures.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Funil</Label>
              <Select value={formData.funnel_id} onValueChange={handleFunnelChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o funil" />
                </SelectTrigger>
                <SelectContent>
                  {funnels.map(f => (
                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Etapa</Label>
              <Select value={formData.stage_id} onValueChange={handleStageChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a etapa" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map(s => (
                    <SelectItem key={s.id} value={s.id}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="value">Valor Potencial (R$)</Label>
              <Input
                id="value"
                type="number"
                value={formData.value}
                onChange={(e) => handleChange('value', e.target.value)}
                placeholder="0,00"
              />
            </div>

            <div>
              <Label htmlFor="company">Empresa</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleChange('company', e.target.value)}
                placeholder="Nome da empresa"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Anotações sobre o lead..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {lead ? 'Salvar Alterações' : 'Criar Lead'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}