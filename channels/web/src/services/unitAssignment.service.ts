// src/services/unitAssignment.service.ts
import { axiosClient } from '../api/axiosClient';
import type { UnassignedResident, AssignedUnit, AssignmentMetrics } from '../types/unitAssignment';

export const unitAssignmentService = {
  getAssignmentsData: async (): Promise<{
    unassignedResidents: UnassignedResident[];
    units: AssignedUnit[];
    metrics: AssignmentMetrics;
  }> => {
    const response = await axiosClient.get<any>('/residents/assignments');
    const data = response.data;

    const unassignedResidents: UnassignedResident[] = (
      data.unassigned_residents || data.unassignedResidents || []
    ).map((r: any) => ({
      id: r.id,
      firstName: r.first_name || r.firstName || '',
      lastName: r.last_name || r.lastName || '',
      email: r.email || '',
      residentType:
        r.resident_type === 'TENANT' || r.residentType === 'Arrendatario'
          ? 'Arrendatario'
          : 'Propietario',
    }));

    // Mapeo flexible para extraer los datos de la tabla unit_residents
    const units: AssignedUnit[] = (data.units || []).map((u: any) => {
      const assigned = u.assigned_resident || u.assignedResident;
      
      // Capturamos el ID del residente ya sea que venga como resident_id o id
      const residentId = assigned?.resident_id || assigned?.id;

      return {
        id: u.id || u.unit_id,
        block: u.block || u.block_street || '',
        houseNumber: u.house_number || u.houseNumber || '',
        areaCoefficient: u.area_coefficient || u.areaCoefficient || 1.0,
        isOccupied: u.is_occupied ?? u.isOccupied ?? !!assigned,
        assignedResident: assigned && residentId
          ? {
              id: residentId,
              name: assigned.name || `${assigned.first_name || ''} ${assigned.last_name || ''}`.trim(),
              type:
                assigned.type === 'TENANT' || assigned.resident_type === 'TENANT'
                  ? 'Arrendatario'
                  : 'Propietario',
            }
          : undefined,
        startDate: u.start_date || u.startDate,
        isActiveStatus: u.is_active_status ?? u.isActiveStatus ?? true,
      };
    });

    const rawMetrics = data.metrics || {};
    const metrics: AssignmentMetrics = {
      totalConnections: rawMetrics.total_connections ?? rawMetrics.totalConnections ?? 0,
      occupiedUnits: rawMetrics.occupied_units ?? rawMetrics.occupiedUnits ?? 0,
      availableUnits: rawMetrics.available_units ?? rawMetrics.availableUnits ?? 0,
      occupancyRate: rawMetrics.occupancy_rate ?? rawMetrics.occupancyRate ?? 0,
    };

    return { unassignedResidents, units, metrics };
  },

  createAssignment: async (residentId: string, unitId: string): Promise<void> => {
    await axiosClient.post('/residents/assignments', {
      resident_id: residentId,
      unit_id: unitId,
    });
  },

  removeAssignment: async (assignmentId: string): Promise<void> => {
    await axiosClient.delete(`/residents/assignments/${assignmentId}`);
  },
};