// src/components/properties/UnitAssignmentsView.tsx
import { useState, useEffect } from 'react';
import { 
  Link as LinkIcon, CheckCircle2, Clock, Grid, List, Calendar, 
  Users, Home, PieChart, History, GripVertical, Loader2, Unlink
} from 'lucide-react';
import type { UnassignedResident, AssignedUnit, AssignmentMetrics } from '../../types/unitAssignment';
import { unitAssignmentService } from '../../services/unitAssignment.service';
import { residentService } from '../../services/resident.service';
import { residentialUnitService } from '../../services/residentialUnit.service';
import { axiosClient } from '../../api/axiosClient';
import { useI18nStore } from '../../store/i18nStore';

// Extendemos localmente el tipo para asegurar que typescript no de error con assignmentId
interface ExtendedAssignedUnit extends AssignedUnit {
  assignmentId?: string;
}

export const UnitAssignmentsView = () => {
  const t = useI18nStore((state) => state.t);

  const [allResidents, setAllResidents] = useState<UnassignedResident[]>([]);
  const [units, setUnits] = useState<ExtendedAssignedUnit[]>([]);
  const [metrics, setMetrics] = useState<AssignmentMetrics>({
    totalConnections: 0, occupiedUnits: 0, availableUnits: 0, occupancyRate: 0,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedResident, setSelectedResident] = useState<UnassignedResident | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<ExtendedAssignedUnit | null>(null);
  const [draggedResident, setDraggedResident] = useState<UnassignedResident | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const [realUnits, assignmentsRes, residentsList] = await Promise.all([
        residentialUnitService.getUnits(),
        axiosClient.get('/residents/assignments').catch(() => ({ data: [] })),
        residentService.getResidents({}),
      ]);

      const rawAssignments = assignmentsRes.data || [];

      // Mapear las asignaciones activas e incluir el ID de la asignación (unit_residents.id)
      const activeAssignmentsMap = new Map<string, any>();
      rawAssignments.forEach((item: any) => {
        if (item.is_active === true) {
          activeAssignmentsMap.set(item.unit_id, {
            assignmentId: item.id, // <-- ID vital para poder borrar la relación
            residentId: item.resident_id,
            name: `${item.resident?.first_name || ''} ${item.resident?.last_name || ''}`.trim(),
            type: item.resident?.resident_type === 'TENANT' ? 'Arrendatario' : 'Propietario',
            startDate: item.start_date,
          });
        }
      });

      const mergedUnits: ExtendedAssignedUnit[] = realUnits.map((u) => {
        const assignment = activeAssignmentsMap.get(u.id);
        return {
          id: u.id,
          assignmentId: assignment?.assignmentId,
          block: u.blockStreet || '',
          houseNumber: u.houseNumber,
          areaCoefficient: u.areaCoefficient,
          isOccupied: !!assignment,
          assignedResident: assignment ? {
            id: assignment.residentId,
            name: assignment.name,
            type: assignment.type,
          } : undefined,
          startDate: assignment?.startDate 
            ? new Date(assignment.startDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
            : undefined,
          isActiveStatus: true,
        };
      });

      setUnits(mergedUnits);

      const mappedResidents: UnassignedResident[] = residentsList.map((r: any) => ({
        id: r.id,
        firstName: r.firstName || r.first_name,
        lastName: r.lastName || r.last_name,
        email: `${r.documentId || r.document_id} - ${r.phone}`,
        residentType: (r.residentType === 'TENANT' || r.resident_type === 'TENANT') ? 'Arrendatario' : 'Propietario',
      }));
      setAllResidents(mappedResidents);

      const occupiedCount = mergedUnits.filter((u) => u.isOccupied).length;
      setMetrics({
        totalConnections: activeAssignmentsMap.size,
        occupiedUnits: occupiedCount,
        availableUnits: mergedUnits.length - occupiedCount,
        occupancyRate: mergedUnits.length ? Number(((occupiedCount / mergedUnits.length) * 100).toFixed(1)) : 0,
      });

      const nathaly = mappedResidents.find((r) => r.id === '88dc9df8-9368-46c4-925c-dce977e19179');
      setSelectedResident(nathaly || mappedResidents[0] || null);

    } catch (error: any) {
      setApiError('Error de conexión con el servidor al cargar las relaciones.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Crear Vinculación
  const executeConnection = async (resident: UnassignedResident, unit: ExtendedAssignedUnit) => {
    try {
      // POST para crear relación
      await unitAssignmentService.createAssignment(resident.id, unit.id);
      
      // Refrescamos los datos desde la BD para asegurar que obtenemos el nuevo assignmentId generado
      await fetchData();
    } catch (error) { console.error(error); }
  };

  // ROMPER VINCULACIÓN (NUEVA FUNCIÓN)
  const executeDisconnection = async (unit: ExtendedAssignedUnit, e: React.MouseEvent) => {
    e.stopPropagation(); // Evita que se dispare el onClick de la tarjeta
    if (!unit.assignmentId) return;

    try {
      // DELETE al backend usando el ID de la tabla unit_residents
      await unitAssignmentService.removeAssignment(unit.assignmentId);
      
      // Actualizamos el estado local instantáneamente
      setUnits((prev) => prev.map((u) =>
        u.id === unit.id ? { 
          ...u, 
          isOccupied: false, 
          assignedResident: undefined, 
          assignmentId: undefined, 
          startDate: undefined 
        } : u
      ));

      // Recalcular métricas al borrar
      setMetrics((prev) => {
        const newOccupied = Math.max(0, prev.occupiedUnits - 1);
        const total = prev.occupiedUnits + prev.availableUnits;
        return {
          ...prev,
          totalConnections: Math.max(0, prev.totalConnections - 1),
          occupiedUnits: newOccupied,
          availableUnits: prev.availableUnits + 1,
          occupancyRate: total > 0 ? Number(((newOccupied / total) * 100).toFixed(1)) : 0,
        };
      });

    } catch (error) {
      console.error('Error al romper la vinculación', error);
      setApiError('No se pudo eliminar la vinculación.');
    }
  };

  const handleDragStart = (res: UnassignedResident) => { setDraggedResident(res); setSelectedResident(res); };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (unit: ExtendedAssignedUnit) => {
    if (draggedResident && !unit.isOccupied) { executeConnection(draggedResident, unit); setDraggedResident(null); }
  };

  const assignedUnitsForSelectedResident = units.filter(u => u.assignedResident?.id === selectedResident?.id);
  const unitsToDraw = assignedUnitsForSelectedResident.length > 0 
    ? assignedUnitsForSelectedResident 
    : [{ id: 'empty', houseNumber: 'Arrastra una unidad aquí', isPlaceholder: true } as any];

  if (isLoading) {
    return (
      <div className="bg-[#18222f] border border-slate-800/80 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[500px] text-gray-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <span className="text-xs font-semibold">Cargando mapa de relaciones...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {apiError && <div className="bg-red-500/10 text-red-400 text-xs p-3 rounded-xl text-center">{apiError}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[620px]">
        
        {/* COLUMNA 1: Residentes */}
        <div className="lg:col-span-3 bg-[#18222f] border border-slate-800/80 rounded-2xl p-4 flex flex-col space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <h3 className="text-xs font-bold text-white tracking-wide">Residents</h3>
            </div>
            <span className="bg-slate-800 border border-slate-700 text-gray-300 text-[11px] font-bold px-2 py-0.5 rounded-full">
              {allResidents.length}
            </span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[520px] pr-1">
            {allResidents.map((res) => {
              const isSelected = selectedResident?.id === res.id;
              return (
                <div
                  key={res.id} draggable onDragStart={() => handleDragStart(res)} onClick={() => setSelectedResident(res)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 select-none ${
                    isSelected ? 'bg-emerald-500/10 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'bg-[#111827]/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <GripVertical className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                  <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {res.firstName[0]}{res.lastName[0]}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-xs font-bold text-white truncate">{res.firstName} {res.lastName}</h4>
                    <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-0.5 ${
                      res.residentType === 'Propietario' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {res.residentType}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLUMNA 2: CANVAS INTERACTIVO */}
        <div className="lg:col-span-5 bg-[#18222f] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide">Drag and Drop / Connect</h3>
            <p className="text-[10px] text-gray-500 mt-0.5">Soporte dinámico para múltiples propiedades</p>
          </div>

          <div className="flex-1 flex items-center justify-center py-6">
            <div className="relative w-full max-w-[460px] h-[320px] mx-auto">
              
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[160px] z-10">
                {selectedResident && (
                  <div className="bg-[#111827] border-2 border-emerald-500 rounded-xl p-3 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-3 animate-fade-in">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {selectedResident.firstName[0]}{selectedResident.lastName[0]}
                    </div>
                    <div className="overflow-hidden">
                      <h5 className="text-xs font-bold text-white truncate">{selectedResident.firstName} {selectedResident.lastName}</h5>
                      <span className="text-[9px] font-bold px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400">
                        {selectedResident.residentType}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="absolute left-[190px] top-1/2 -translate-y-1/2 w-12 h-12 z-20">
                <div className="w-full h-full rounded-full bg-[#111827] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  <LinkIcon className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              <div className="absolute left-[270px] top-1/2 -translate-y-1/2 w-[140px] z-10 flex flex-col gap-4">
                {unitsToDraw.map((u: any) => (
                  <div
                    key={u.id}
                    className={`h-[44px] px-4 rounded-xl border text-xs font-bold flex items-center gap-2 justify-between ${
                      u.isPlaceholder 
                        ? 'border-dashed border-slate-700 bg-[#111827]/40 text-gray-600' 
                        : 'bg-[#111827] border-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                    }`}
                  >
                    <span className="truncate">{u.houseNumber}</span>
                  </div>
                ))}
              </div>

              <svg className="absolute inset-0 w-[460px] h-[320px] pointer-events-none z-0">
                {selectedResident && (
                  <>
                    <path d="M 160 160 L 190 160" fill="none" stroke="#10b981" strokeWidth="3" className="filter drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    {unitsToDraw.map((_, index) => {
                      const totalItems = unitsToDraw.length;
                      const itemHeight = 44;
                      const gap = 16;
                      const totalHeight = (totalItems * itemHeight) + ((totalItems - 1) * gap);
                      const startY = 160 - (totalHeight / 2);
                      const targetY = startY + (index * (itemHeight + gap)) + (itemHeight / 2);

                      return (
                        <g key={index}>
                          <path d={`M 238 160 C 255 160, 255 ${targetY}, 270 ${targetY}`} fill="none" stroke="#10b981" strokeWidth="3" className="filter drop-shadow-[0_0_10px_rgba(16,185,129,0.8)] transition-all duration-300" />
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>

            </div>
          </div>
        </div>

        {/* COLUMNA 3: Catálogo General */}
        <div className="lg:col-span-4 bg-[#18222f] border border-slate-800/80 rounded-2xl p-4 flex flex-col space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-gray-400" />
              <h3 className="text-xs font-bold text-white tracking-wide">Residential Units</h3>
            </div>
            <div className="flex items-center gap-1 text-gray-500">
              <button className="p-1 hover:text-white"><Grid className="w-3.5 h-3.5" /></button>
              <button className="p-1 hover:text-white"><List className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[520px] pr-1">
            {units.map((unit) => {
              const isOwnerCurrentResident = unit.assignedResident?.id === selectedResident?.id;
              const multiPropertiesCount = units.filter(u => u.assignedResident?.id === unit.assignedResident?.id).length;
              const isMultiPropertyOwner = multiPropertiesCount > 1;

              if (unit.isOccupied) {
                return (
                  <div key={unit.id} onClick={() => setSelectedUnit(unit)}
                    className={`bg-[#111827] border-2 rounded-2xl p-4 transition-all cursor-pointer ${
                      isOwnerCurrentResident ? 'border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)]' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-white">{unit.houseNumber}</h4>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>

                    <div className="text-[11px] text-gray-400 space-y-1">
                      {isMultiPropertyOwner && unit.assignedResident && (
                        <p className="text-gray-500 font-semibold">
                          [Multi-property owner: {unit.assignedResident.name.charAt(0)}. {unit.assignedResident.name.split(' ').pop()}]
                        </p>
                      )}
                      <p>Area Coefficient: {unit.areaCoefficient}</p>
                    </div>

                    {/* BOTÓN DE ROMPER VINCULACIÓN */}
                    {unit.assignmentId && (
                      <div className="mt-4 pt-4 border-t border-slate-700/60">
                        <button
                          onClick={(e) => executeDisconnection(unit, e)}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors text-[11px] font-bold active:scale-98"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                          <span>{t('properties.assignments.unlink', 'Romper Vinculación')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div key={unit.id} onDragOver={handleDragOver} onDrop={() => handleDrop(unit)} onClick={() => { if (selectedResident) executeConnection(selectedResident, unit); }}
                  className="bg-[#111827]/50 border border-slate-800/80 rounded-xl p-3.5 space-y-2 hover:border-slate-700 transition-all cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-blue-500" />
                    <h4 className="text-xs font-bold text-white">{unit.houseNumber}</h4>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    <p>{unit.block}</p>
                    <p>Area Coefficient: {unit.areaCoefficient}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-blue-400 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-blue-500" /><span>Available</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* MÉTRICAS */}
      <div className="bg-[#18222f] border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full sm:w-auto">
          <div className="flex items-center gap-3"><Clock className="w-5 h-5 text-gray-500" /><div><p className="text-[10px] text-gray-500 font-medium">Total Connections</p><p className="text-sm font-bold text-emerald-400">{metrics.totalConnections}</p></div></div>
          <div className="flex items-center gap-3"><Users className="w-5 h-5 text-gray-500" /><div><p className="text-[10px] text-gray-500 font-medium">Occupied Units</p><p className="text-sm font-bold text-emerald-400">{metrics.occupiedUnits}</p></div></div>
          <div className="flex items-center gap-3"><Home className="w-5 h-5 text-gray-500" /><div><p className="text-[10px] text-gray-500 font-medium">Available Units</p><p className="text-sm font-bold text-blue-400">{metrics.availableUnits}</p></div></div>
          <div className="flex items-center gap-3"><PieChart className="w-5 h-5 text-gray-500" /><div><p className="text-[10px] text-gray-500 font-medium">Occupancy Rate</p><p className="text-sm font-bold text-purple-400">{metrics.occupancyRate}%</p></div></div>
        </div>
      </div>
    </div>
  );
};