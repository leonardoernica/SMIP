'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Share2 } from 'lucide-react';

export default function GraphPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Grafo de Vínculos</h1>
        <p className="text-sm text-slate-500 mt-1">
          Visualização interativa de vínculos entre entidades.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Share2 size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Visualização em Grafo</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Grafo interativo de relações entre órgãos, empresas e agentes.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
