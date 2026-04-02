'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  FileText, 
  Building2, 
  Users, 
  Share2, 
  Search, 
  CheckSquare,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Alertas', icon: AlertTriangle, href: '/alerts' },
  { label: 'Contratos', icon: FileText, href: '/contracts' },
  { label: 'Empresas', icon: Building2, href: '/companies' },
  { label: 'Agentes', icon: Users, href: '/agents' },
  { label: 'Grafo', icon: Share2, href: '/graph' },
  { label: 'Busca', icon: Search, href: '/search' },
  { label: 'Revisão', icon: CheckSquare, href: '/review' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-50 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">
          S
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">SMIP</h1>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                isActive 
                  ? "bg-slate-800 text-white font-medium" 
                  : "hover:bg-slate-800/50 hover:text-slate-100"
              )}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-800/50 hover:text-slate-100 transition-colors"
        >
          <Settings size={18} />
          <span>Configurações</span>
        </Link>
      </div>
    </aside>
  );
}
