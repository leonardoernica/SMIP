import { Card, CardContent } from '@/components/ui/Card';
import { AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { KPI } from '@/types';

interface KPICardsProps {
  kpis: KPI;
}

export function KPICards({ kpis }: KPICardsProps) {
  const cards = [
    { 
      label: 'Total de Alertas', 
      value: kpis.totalAlerts, 
      icon: Info, 
      color: 'blue',
      description: 'Alertas detectados no período'
    },
    { 
      label: 'Críticos (Vermelho)', 
      value: kpis.redAlerts, 
      icon: AlertOctagon, 
      color: 'red',
      description: 'Alta severidade e evidência'
    },
    { 
      label: 'Relevantes (Laranja)', 
      value: kpis.orangeAlerts, 
      icon: AlertTriangle, 
      color: 'orange',
      description: 'Severidade moderada'
    },
    { 
      label: 'Indícios (Amarelo)', 
      value: kpis.yellowAlerts, 
      icon: AlertTriangle, 
      color: 'yellow',
      description: 'Inconsistências iniciais'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <h4 className="text-2xl font-bold text-slate-900 mt-1">{card.value.toLocaleString('pt-BR')}</h4>
              </div>
              <div className={cn(
                "p-2 rounded-lg",
                card.color === 'blue' && "bg-blue-50 text-blue-600",
                card.color === 'red' && "bg-red-50 text-red-600",
                card.color === 'orange' && "bg-orange-50 text-orange-600",
                card.color === 'yellow' && "bg-yellow-50 text-yellow-600",
              )}>
                <card.icon size={20} />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
