// src/components/properties/ResidentialUnitsView.tsx
import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';
import type { ResidentialUnit } from '../../types/residentialUnit';
import { residentialUnitService } from '../../services/residentialUnit.service';
import { useI18nStore } from '../../store/i18nStore';
import { AddUnitModal } from './AddUnitModal';
import { EditUnitModal } from './EditUnitModal';
import { DeleteUnitModal } from './DeleteUnitModal';

export const ResidentialUnitsView = () => {
  const t = useI18nStore((state) => state.t);
  
  // Estados de datos y API
  const [units, setUnits] = useState<ResidentialUnit[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Estados de modales
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<ResidentialUnit | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<ResidentialUnit | null>(null);

  // Efecto que consulta GET /residents/units?search=...
  useEffect(() => {
    const fetchUnits = async () => {
      setIsLoading(true);
      setApiError(null);
      try {
        const data = await residentialUnitService.getUnits(searchTerm);
        setUnits(data);
      } catch (error: any) {
        setApiError('Error al cargar las unidades residenciales');
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce de 400ms para evitar peticiones por cada tecla
    const delayDebounceFn = setTimeout(() => {
      fetchUnits();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSaveUnit = (newUnit: ResidentialUnit) => {
    setUnits((prev) => [newUnit, ...prev]);
  };

  const handleUpdateUnit = (updatedUnit: ResidentialUnit) => {
    setUnits((prev) => prev.map((u) => (u.id === updatedUnit.id ? updatedUnit : u)));
  };

  const handleConfirmDelete = () => {
    if (!deletingUnit) return;
    setUnits((prev) => prev.filter((u) => u.id !== deletingUnit.id));
    setDeletingUnit(null);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const updatedStatus = !currentStatus;
    setUnits((prev) => prev.map((unit) => (unit.id === id ? { ...unit, isHabitated: updatedStatus } : unit)));
    try {
      await residentialUnitService.toggleHabitatedStatus(id, updatedStatus);
    } catch (error) {
      setUnits((prev) => prev.map((unit) => (unit.id === id ? { ...unit, isHabitated: currentStatus } : unit)));
    }
  };

  return (
    <div className="bg-[#18222f] border border-slate-800/60 rounded-xl p-6 space-y-6 shadow-xl">
      
      {/* Encabezado y Acción + Add Unit */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide">
            {t('properties.units_view.title', 'Housing Units Registry')}
          </h2>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-xs font-bold shadow-md shadow-blue-600/10 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{t('properties.units_view.btn_add_unit', 'Add Unit')}</span>
        </button>
      </div>

      {/* Buscador reactivo a GET /residents/units?search=... */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
        <input
          type="text"
          placeholder={t('properties.units_view.search_placeholder', 'Search')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#0f172a]/60 border border-slate-800 text-white placeholder-gray-500 text-xs rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Alerta de Error de API */}
      {apiError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-lg text-center">
          {apiError}
        </div>
      )}

      {/* Tabla de Unidades Residenciales */}
      <div className="overflow-x-auto relative min-h-[160px]">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#18222f]/80 z-10 text-xs font-semibold text-gray-400 gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            <span>Cargando unidades...</span>
          </div>
        ) : units.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-500">
            No se encontraron unidades residenciales.
          </div>
        ) : null}

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-bold tracking-wider text-gray-400">
              <th className="pb-4 font-semibold">{t('properties.units_view.th_block_street', 'Block/Street')}</th>
              <th className="pb-4 font-semibold">{t('properties.units_view.th_house_number', 'House Number')}</th>
              <th className="pb-4 font-semibold">{t('properties.units_view.th_area_coefficient', 'Area Coefficient')}</th>
              <th className="pb-4 font-semibold">{t('properties.units_view.th_habitated_status', 'Habitated Status')}</th>
              <th className="pb-4 font-semibold text-right">{t('properties.units_view.th_actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className={`divide-y divide-slate-800/40 text-xs font-medium text-gray-300 ${isLoading ? 'opacity-20' : ''}`}>
            {units.map((unit) => (
              <tr key={unit.id} className="hover:bg-slate-800/20 transition-colors">
                <td className="py-4 text-white font-medium">{unit.blockStreet}</td>
                <td className="py-4 text-gray-300">
                  {unit.houseNumber} {unit.levelFloor && <span className="text-gray-500 text-[10px]">({unit.levelFloor})</span>}
                </td>
                <td className="py-4 text-gray-400">{unit.areaCoefficient}</td>
                
                {/* Interruptor Habitado (Toggle) */}
                <td className="py-4">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(unit.id, unit.isHabitated)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      unit.isHabitated
                        ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]'
                        : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                        unit.isHabitated ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </td>

                {/* Acciones */}
                <td className="py-4 text-right">
                  <div className="flex items-center justify-end gap-4 text-gray-400">
                    <button 
                      onClick={() => setEditingUnit(unit)}
                      className="flex items-center gap-1 hover:text-white transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span className="text-[11px]">{t('properties.units_view.action_edit', 'Edit')}</span>
                    </button>
                    <button 
                      onClick={() => setDeletingUnit(unit)}
                      className="flex items-center gap-1 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="text-[11px]">{t('properties.units_view.action_delete', 'Delete')}</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modales */}
      <AddUnitModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSave={handleSaveUnit} />
      <EditUnitModal isOpen={!!editingUnit} unit={editingUnit} onClose={() => setEditingUnit(null)} onSave={handleUpdateUnit} />
      <DeleteUnitModal isOpen={!!deletingUnit} unit={deletingUnit} onClose={() => setDeletingUnit(null)} onConfirm={handleConfirmDelete} />
    </div>
  );
};