'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { FileText } from 'lucide-react';

export default function ContractsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Contratos</h1>
        <p className="text-sm text-slate-500 mt-1">
          Exploração de contratos públicos e seus dados detalhados.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <FileText size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Módulo de Contratos</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página listará contratos com filtros por valor, órgão, modalidade e período.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
