'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Search } from 'lucide-react';

export default function SearchPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Busca Investigativa</h1>
        <p className="text-sm text-slate-500 mt-1">
          Busca por nomes de órgãos, CNPJs, contratos e termos.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Search size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Busca Avançada</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página permitirá buscas investigativas com filtros avançados por múltiplas entidades.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
