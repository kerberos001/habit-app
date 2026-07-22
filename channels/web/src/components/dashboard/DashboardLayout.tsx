// src/components/dashboard/DashboardLayout.tsx
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { DashboardView } from './DashboardView';
import { PropertiesModule } from '../properties/PropertiesModule'; // Importamos la nueva vista

export const DashboardLayout = () => {
  // Inicializamos por defecto en 'inicio' o 'propiedades' según desees
  const [activeTab, setActiveTab] = useState('propiedades');
  const user = useAuthStore((state) => state.user);

  // Mapeamos dinámicamente el ID de la opción seleccionada a su vista correspondiente
  const renderContent = () => {
    switch (activeTab) {
      case 'inicio':
        return <DashboardView />;
      case 'propiedades':
        return <PropertiesModule />;;
      default:
        return (
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider p-4">
            Módulo en desarrollo: {activeTab}
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] overflow-hidden antialiased font-sans">
      {/* Barra lateral izquierda */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Contenedor central de ejecución */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Cabecera superior */}
        <header className="h-16 border-b border-slate-800/40 px-8 flex items-center justify-between shrink-0 bg-[#0f172a]">
          <div>
            <h1 className="text-md font-bold text-white tracking-wide capitalize">
              {activeTab === 'inicio' ? 'Dashboard' : activeTab}
            </h1>
          </div>
          
          {/* Perfil del usuario autenticado */}
          <div className="flex items-center gap-3 cursor-pointer group select-none">
            <div className="text-right">
              <p className="text-xs font-bold text-white group-hover:text-gray-200">{user?.username || 'Carlos R.'}</p>
              <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">{user?.role || 'Admin'}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold border border-slate-600 uppercase">
              {user?.username?.slice(0, 2) || 'CR'}
            </div>
            <ChevronDown className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" />
          </div>
        </header>

        {/* Espacio dinámico donde se inyectan las pantallas */}
        <main className="flex-1 overflow-y-auto p-8 bg-[#0c1222]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};