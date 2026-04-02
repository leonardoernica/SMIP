'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Building2 } from 'lucide-react';

export default function CompaniesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Empresas</h1>
        <p className="text-sm text-slate-500 mt-1">
          Cadastro e análise de fornecedores e empresas relacionadas a contratos públicos.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Building2 size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Módulo de Empresas</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página exibirá empresas com seus contratos, vínculos e alertas associados.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
