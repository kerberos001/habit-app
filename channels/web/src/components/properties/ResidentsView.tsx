// src/components/properties/ResidentsView.tsx
import { useState, useEffect } from 'react';
import { Search, ChevronDown, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Resident } from '../../types/resident';
import { AddResidentModal } from './AddResidentModal';
import { EditResidentModal } from './EditResidentModal';
import { DeleteResidentModal } from './DeleteResidentModal';
import type { AddResidentFormValues } from './schema';
import { useI18nStore } from '../../store/i18nStore';
import { residentService } from '../../services/resident.service'; // Importamos el servicio

export const ResidentsView = () => {
  const t = useI18nStore((state) => state.t);

  // Estados de datos y carga
  const [residents, setResidents] = useState<Resident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Estados de Filtros de la Barra de Acciones
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'TENANT' | 'OWNER' | ''>('');
  const [selectedStatus, setSelectedStatus] = useState<'active' | 'inactive' | 'active'>('active');

  // Estados de Modales
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [deletingResident, setDeletingResident] = useState<Resident | null>(null);

  // Efecto encargado de consultar el endpoint real ante cualquier cambio de filtros
  useEffect(() => {
    const fetchFilteredResidents = async () => {
      setIsLoading(true);
      setApiError(null);
      try {
        const data = await residentService.getResidents({
          search: searchTerm,
          type: selectedType,
          status: selectedStatus as 'active' | 'inactive',
        });
        setResidents(data);
      } catch (error: any) {
        setApiError('Error al cargar los residentes del servidor');
      } finally {
        setIsLoading(false);
      }
    };

    // Aplicamos un debounce de 400ms para la búsqueda por texto
    const delayDebounceFn = setTimeout(() => {
      fetchFilteredResidents();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedType, selectedStatus]);

  const handleSaveResident = (newResident: Resident) => {
    // Insertamos directamente el objeto estructurado por la respuesta de la API
    setResidents((prev) => [newResident, ...prev]);
  };

  const handleUpdateResident = (values: AddResidentFormValues) => {
    if (!editingResident) return;
    setResidents((prev) => prev.map((r) => (r.id === editingResident.id ? { ...r, ...values } : r)));
    setEditingResident(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingResident) return;
    setResidents((prev) => prev.filter((r) => r.id !== deletingResident.id));
    setDeletingResident(null);
  };

  return (
    <div className="space-y-6">
      

      <div className="bg-[#18222f] border border-slate-800/60 rounded-xl p-6 space-y-6 shadow-xl">
        
        {/* 2. Barra de Acciones Internacionalizada y Funcional */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="flex flex-1 w-full sm:w-auto gap-3 items-center">
            
            {/* Buscador reactivo */}
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3.5 h-4 w-4 text-gray-500 pointer-events-none" />
              <input
                type="text"
                placeholder={t('properties.residents_view.search_placeholder', 'Search residents...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0f172a]/60 border border-slate-800 text-white placeholder-gray-500 text-xs rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
            
            {/* Selector de Tipo (Mapeado al endpoint) */}
            <div className="relative flex items-center">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="bg-[#0f172a]/60 border border-slate-800 text-gray-400 pl-4 pr-8 py-2.5 rounded-lg text-xs font-semibold hover:text-white transition-colors appearance-none cursor-pointer outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">{t('properties.residents_view.filter_type', 'Type')}</option>
                <option value="TENANT">Tenant</option>
                <option value="OWNER">Owner</option>
              </select>
              <ChevronDown className="absolute right-2.5 h-3.5 w-3.5 text-gray-500 pointer-events-none" />
            </div>

            {/* Selector de Estado (Mapeado al endpoint) */}
            <div className="relative flex items-center">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="bg-[#0f172a]/60 border border-slate-800 text-gray-400 pl-4 pr-8 py-2.5 rounded-lg text-xs font-semibold hover:text-white transition-colors appearance-none cursor-pointer outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown className="absolute right-2.5 h-3.5 w-3.5 text-gray-500 pointer-events-none" />
            </div>
          </div>

          <button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-xs font-bold shadow-md shadow-blue-600/10 active:scale-95 transition-all">
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('properties.residents_view.btn_add_resident', 'Add Resident')}</span>
          </button>
        </div>

        {/* Mensajes de feedback visual de la API */}
        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-lg text-center">
            {apiError}
          </div>
        )}

        {/* 3. Tabla de Datos */}
        <div className="overflow-x-auto relative min-h-[150px]">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-[#18222f]/80 z-10 text-xs font-semibold text-gray-400">
              Cargando registros...
            </div>
          ) : residents.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-500">
              No se encontraron registros de residentes.
            </div>
          ) : null}

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                <th className="pb-4 font-semibold">{t('properties.residents_view.th_first_name', 'First Name')}</th>
                <th className="pb-4 font-semibold">{t('properties.residents_view.th_last_name', 'Last Name')}</th>
                <th className="pb-4 font-semibold">{t('properties.residents_view.th_document_id', 'Document ID')}</th>
                <th className="pb-4 font-semibold">{t('properties.residents_view.th_phone', 'Phone')}</th>
                <th className="pb-4 font-semibold">{t('properties.residents_view.th_resident_type', 'Resident Type')}</th>
                <th className="pb-4 font-semibold text-right">{t('properties.residents_view.th_actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-slate-800/40 text-xs font-medium text-gray-300 ${isLoading ? 'opacity-20' : ''}`}>
              {residents.map((resident) => (
                <tr key={resident.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-3.5">{resident.firstName}</td>
                  <td className="py-3.5">{resident.lastName}</td>
                  <td className="py-3.5 text-gray-400">{resident.documentId}</td>
                  <td className="py-3.5 text-gray-400">{resident.phone}</td>
                  <td className="py-3.5">
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border ${
                      resident.residentType === 'Arrendatario' 
                        ? 'border-blue-500/30 text-blue-400 bg-blue-500/5' 
                        : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5'
                    }`}>
                      {resident.residentType === 'Arrendatario'
                        ? t('properties.residents_view.type_tenant', 'Tenant')
                        : t('properties.residents_view.type_owner', 'Owner')}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end gap-4 text-gray-400">
                      <button onClick={() => setEditingResident(resident)} className="flex items-center gap-1 hover:text-white transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                        <span className="text-[11px]">{t('properties.residents_view.action_edit', 'Edit')}</span>
                      </button>
                      <button onClick={() => setDeletingResident(resident)} className="flex items-center gap-1 hover:text-red-400 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[11px]">{t('properties.residents_view.action_delete', 'Delete')}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4. Paginación */}
        <div className="flex items-center justify-end gap-4 border-t border-slate-800 pt-4 text-xs font-semibold text-gray-400">
          <div className="flex items-center gap-2">
            <span>{t('properties.residents_view.page_label', 'Page')}</span>
            <div className="bg-[#0f172a]/60 border border-slate-800 text-white rounded px-3 py-1 text-center w-10">1</div>
            <span>{t('properties.residents_view.page_of', 'of')} 5</span>
          </div>
          <div className="flex gap-1.5">
            <button className="p-1.5 bg-[#0f172a]/40 border border-slate-800/80 rounded hover:text-white disabled:opacity-30 transition-colors" disabled>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-1.5 bg-[#0f172a]/40 border border-slate-800/80 rounded hover:text-white transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modales */}
      <AddResidentModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSave={handleSaveResident} />
      <EditResidentModal isOpen={!!editingResident} resident={editingResident} onClose={() => setEditingResident(null)} onSave={handleUpdateResident} />
      <DeleteResidentModal isOpen={!!deletingResident} resident={deletingResident} onClose={() => setDeletingResident(null)} onConfirm={handleConfirmDelete} />
    </div>
  );
};