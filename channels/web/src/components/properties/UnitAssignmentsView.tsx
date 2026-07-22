// src/components/properties/UnitAssignmentsView.tsx
import { useState, useEffect } from 'react';
import { 
  Link as LinkIcon, CheckCircle2, Clock, Grid, List, Calendar, 
  Users, Home, PieChart, History, GripVertical, Loader2
} from 'lucide-react';
import type { UnassignedResident, AssignedUnit, AssignmentMetrics } from '../../types/unitAssignment';
import { unitAssignmentService } from '../../services/unitAssignment.service';
import { residentService } from '../../services/resident.service';
import { residentialUnitService } from '../../services/residentialUnit.service';
import { axiosClient } from '../../api/axiosClient'; // Importante para leer el JSON crudo

export const UnitAssignmentsView = () => {
  const [allResidents, setAllResidents] = useState<UnassignedResident[]>([]);
  const [units, setUnits] = useState<AssignedUnit[]>([]);
  const [metrics, setMetrics] = useState<AssignmentMetrics>({
    totalConnections: 0, occupiedUnits: 0, availableUnits: 0, occupancyRate: 0,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedResident, setSelectedResident] = useState<UnassignedResident | null>(null);
  const [draggedResident, setDraggedResident] = useState<UnassignedResident | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setApiError(null);
      try {
        // 1. Obtener datos directamente desde los endpoints para garantizar lectura del JSON exacto
        const [realUnits, assignmentsRes, residentsList] = await Promise.all([
          residentialUnitService.getUnits(),
          axiosClient.get('/residents/assignments').catch(() => ({ data: [] })),
          residentService.getResidents({}),
        ]);

        const rawAssignments = assignmentsRes.data || [];

        // 2. Mapear las asignaciones activas usando los IDs exactos del JSON
        const activeAssignmentsMap = new Map<string, any>();
        rawAssignments.forEach((item: any) => {
          if (item.is_active === true) {
            activeAssignmentsMap.set(item.unit_id, {
              residentId: item.resident_id,
              name: `${item.resident?.first_name || ''} ${item.resident?.last_name || ''}`.trim(),
              type: item.resident?.resident_type === 'TENANT' ? 'Arrendatario' : 'Propietario',
              startDate: item.start_date,
            });
          }
        });

        // 3. Fusión del catálogo de unidades con sus asignaciones
        const mergedUnits: AssignedUnit[] = realUnits.map((u) => {
          const assignment = activeAssignmentsMap.get(u.id);
          return {
            id: u.id,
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

        // 4. Mapear lista completa de residentes
        const mappedResidents: UnassignedResident[] = residentsList.map((r: any) => ({
          id: r.id,
          firstName: r.firstName || r.first_name,
          lastName: r.lastName || r.last_name,
          email: `${r.documentId || r.document_id} - ${r.phone}`,
          residentType: (r.residentType === 'TENANT' || r.resident_type === 'TENANT') ? 'Arrendatario' : 'Propietario',
        }));
        setAllResidents(mappedResidents);

        // 5. Cálculos de métricas
        const occupiedCount = mergedUnits.filter((u) => u.isOccupied).length;
        setMetrics({
          totalConnections: activeAssignmentsMap.size,
          occupiedUnits: occupiedCount,
          availableUnits: mergedUnits.length - occupiedCount,
          occupancyRate: mergedUnits.length ? Number(((occupiedCount / mergedUnits.length) * 100).toFixed(1)) : 0,
        });

        // Autoseleccionar a Nathaly Paillacho (para ver la demostración) o al primero
        const nathaly = mappedResidents.find((r) => r.id === '88dc9df8-9368-46c4-925c-dce977e19179');
        setSelectedResident(nathaly || mappedResidents[0] || null);

      } catch (error: any) {
        setApiError('Error de conexión con el servidor al cargar las relaciones.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const executeConnection = async (resident: UnassignedResident, unit: AssignedUnit) => {
    try {
      await unitAssignmentService.createAssignment(resident.id, unit.id);
      setUnits((prev) => prev.map((u) =>
        u.id === unit.id ? { ...u, isOccupied: true, assignedResident: { id: resident.id, name: `${resident.firstName} ${resident.lastName}`, type: resident.residentType }, isActiveStatus: true } : u
      ));
    } catch (error) { console.error(error); }
  };

  const handleDragStart = (res: UnassignedResident) => { setDraggedResident(res); setSelectedResident(res); };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (unit: AssignedUnit) => {
    if (draggedResident && !unit.isOccupied) { executeConnection(draggedResident, unit); setDraggedResident(null); }
  };

  // --- OBTENCIÓN DE UNIDADES DEL RESIDENTE SELECCIONADO ---
  const assignedUnitsForSelectedResident = units.filter(
    (u) => u.assignedResident?.id === selectedResident?.id
  );

  // Determinar nodos a dibujar en el centro (Si no tiene unidades, muestra un cajón vacío para soltar)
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

        {/* COLUMNA 2: CANVAS INTERACTIVO (DISEÑO EXACTO BIFURCADO) */}
        <div className="lg:col-span-5 bg-[#18222f] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide">Drag and Drop / Connect</h3>
            <p className="text-[10px] text-gray-500 mt-0.5">Soporte dinámico para múltiples propiedades</p>
          </div>

          <div className="flex-1 flex items-center justify-center py-6">
            
            {/* Contenedor central con coordenadas exactas */}
            <div className="relative w-full max-w-[460px] h-[320px] mx-auto">
              
              {/* NODO IZQUIERDO: Residente */}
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

              {/* NODO CENTRAL: Icono de Enlace */}
              <div className="absolute left-[190px] top-1/2 -translate-y-1/2 w-12 h-12 z-20">
                <div className="w-full h-full rounded-full bg-[#111827] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  <LinkIcon className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              {/* NODO DERECHO: Unidades de este residente */}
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

              {/* DIBUJO GEOMÉTRICO SVG EXACTO */}
              <svg className="absolute inset-0 w-[460px] h-[320px] pointer-events-none z-0">
                {selectedResident && (
                  <>
                    {/* Trazado 1: Del residente al enlace central */}
                    <path d="M 160 160 L 190 160" fill="none" stroke="#10b981" strokeWidth="3" className="filter drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    
                    {/* Trazado 2: Bifurcaciones hacia las unidades */}
                    {unitsToDraw.map((_, index) => {
                      const totalItems = unitsToDraw.length;
                      const itemHeight = 44;
                      const gap = 16;
                      const totalHeight = (totalItems * itemHeight) + ((totalItems - 1) * gap);
                      const startY = 160 - (totalHeight / 2);
                      const targetY = startY + (index * (itemHeight + gap)) + (itemHeight / 2);

                      return (
                        <g key={index}>
                          {/* Línea desde el eslabón hacia la tarjeta central */}
                          <path
                            d={`M 238 160 C 255 160, 255 ${targetY}, 270 ${targetY}`}
                            fill="none" stroke="#10b981" strokeWidth="3"
                            className="filter drop-shadow-[0_0_10px_rgba(16,185,129,0.8)] transition-all duration-300"
                          />                          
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
              
              // Verifica si el residente tiene más de una propiedad asignada
              const multiPropertiesCount = units.filter(u => u.assignedResident?.id === unit.assignedResident?.id).length;
              const isMultiPropertyOwner = multiPropertiesCount > 1;

              if (unit.isOccupied) {
                return (
                  <div key={unit.id} className={`bg-[#111827] border-2 rounded-2xl p-4 space-y-3 transition-all ${
                      isOwnerCurrentResident ? 'border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)]' : 'border-slate-800 hover:border-slate-700'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-white">{unit.houseNumber}</h4>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>

                    <div className="text-[11px] text-gray-400 space-y-0.5">
                      <p>{unit.block}</p>
                      
                      {/* ETIQUETA DE MULTI-PROPERTY EXACTAMENTE COMO EN LA FOTO */}
                      {isMultiPropertyOwner && unit.assignedResident && (
                        <p className="text-gray-500 font-semibold py-0.5">
                          [Multi-property owner: {unit.assignedResident.name.charAt(0)}. {unit.assignedResident.name.split(' ').pop()}]
                        </p>
                      )}

                      <p>Area Coefficient: {unit.areaCoefficient}</p>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                      <span>Occupied</span>
                    </div>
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