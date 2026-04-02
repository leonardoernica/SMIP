'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Users } from 'lucide-react';

export default function AgentsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agentes Públicos</h1>
        <p className="text-sm text-slate-500 mt-1">
          Perfis de agentes públicos e seus vínculos com contratos e empresas.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Users size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Módulo de Agentes</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página listará agentes públicos, seus cargos e vínculos com contratos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
