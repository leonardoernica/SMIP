'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { CheckSquare } from 'lucide-react';

export default function ReviewPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Fila de Revisão</h1>
        <p className="text-sm text-slate-500 mt-1">
          Gerencie alertas pendentes de análise humana.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <CheckSquare size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Fila de Revisão</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página exibirá uma tabela operacional para revisão de alertas com ações de confirmação ou descarte.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
