// src/components/dashboard/Sidebar.tsx
import { NAV_ITEMS } from '../../constants/navigation';
import { useAuthStore } from '../../store/authStore';
import { useI18nStore } from '../../store/i18nStore';
import { Building } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (id: string) => void;
}

export const Sidebar = ({ activeTab, onTabChange }: SidebarProps) => {
  const user = useAuthStore((state) => state.user);
  const t = useI18nStore((state) => state.t);
  
  return (
    <aside className="w-64 bg-[#18222f] text-gray-400 flex flex-col h-screen border-r border-slate-800/60 shrink-0">
      {/* Brand Header */}
      <div className="p-6 flex flex-col gap-1 border-b border-slate-800/40">
        <div className="flex items-center gap-2 text-white font-bold text-xl tracking-wide">
          <div className="p-1.5 bg-blue-600 rounded-lg">
            <Building className="w-5 h-5 text-white" />
          </div>
          {/* Nombre de marca dinámico */}
          <span>{t('brand.name', 'HabitFlow')}</span>
        </div>
        {/* Lema comercial dinámico */}
        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider leading-tight mt-1">
          {t('brand.tagline', 'Professional Real Estate Administration SaaS Platform')}
        </span>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : 'hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
              <span className="truncate text-left">{t(item.translationKey, item.id)}</span>
            </button>
          );
        })}
      </nav>

      {/* User Session Info Footer */}
      <div className="p-4 border-t border-slate-800/40 flex items-center gap-3 bg-[#131b26]/40">
        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold border border-slate-600 uppercase">
          {user?.username?.slice(0, 2) || 'US'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-white truncate">{user?.username || 'Carlos R.'}</p>
          <p className="text-[10px] text-gray-500 font-semibold truncate uppercase tracking-wider">{user?.role || 'Admin'}</p>
        </div>
      </div>
    </aside>
  );
};