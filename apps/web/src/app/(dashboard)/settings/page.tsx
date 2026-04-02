'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Configurações</h1>
        <p className="text-sm text-slate-500 mt-1">
          Gerencie sua conta e preferências do sistema.
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Settings size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="text-sm text-slate-600 font-medium">Configurações</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Em desenvolvimento. Esta página exibirá preferências de usuário, notificações e administração do sistema.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
