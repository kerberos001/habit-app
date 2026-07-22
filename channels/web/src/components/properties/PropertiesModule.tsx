// src/components/properties/PropertiesModule.tsx
import { useState } from 'react';
import { ResidentsView } from './ResidentsView';
import { ResidentialUnitsView } from './ResidentialUnitsView';
import { useI18nStore } from '../../store/i18nStore';

export const PropertiesModule = () => {
  const t = useI18nStore((state) => state.t);
  const [activeTab, setActiveTab] = useState<'residents' | 'units' | 'assignments'>('units');

  return (
    <div className="space-y-6">
      {/* Navegación Superior Unificada de Pestañas */}
      <div className="flex items-center gap-8 border-b border-slate-800/60 pb-px">
        <button
          onClick={() => setActiveTab('residents')}
          className={`pb-3 text-xs font-bold tracking-wide border-b-2 transition-all ${
            activeTab === 'residents'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent text-gray-500 hover:text-gray-300'
          }`}
        >
          [{t('properties.residents_view.tab_residents', 'Residents')}]
        </button>

        <button
          onClick={() => setActiveTab('units')}
          className={`pb-3 text-xs font-bold tracking-wide border-b-2 transition-all ${
            activeTab === 'units'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent text-gray-500 hover:text-gray-300'
          }`}
        >
          [{t('properties.residents_view.tab_units', 'Residential Units')}]
        </button>

        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-3 text-xs font-bold tracking-wide border-b-2 transition-all ${
            activeTab === 'assignments'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent text-gray-500 hover:text-gray-300'
          }`}
        >
          [{t('properties.residents_view.tab_assignments', 'Unit Assignments')}]
        </button>
      </div>

      {/* Renderizado Condicional según la Pestaña Activa */}
      {activeTab === 'residents' && <ResidentsView />}
      {activeTab === 'units' && <ResidentialUnitsView />}
      {activeTab === 'assignments' && (
        <div className="p-8 bg-[#18222f] border border-slate-800/60 rounded-xl text-center text-xs text-gray-500">
          Módulo de Asignaciones de Unidades en desarrollo...
        </div>
      )}
    </div>
  );
};