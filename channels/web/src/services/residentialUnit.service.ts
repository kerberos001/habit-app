// src/services/residentialUnit.service.ts
import { axiosClient } from '../api/axiosClient';
import type { ResidentialUnit } from '../types/residentialUnit';
import type { AddUnitFormValues } from '../components/properties/unitsSchema';

export const residentialUnitService = {
  // GET /residents/units?search=...
  getUnits: async (search?: string): Promise<ResidentialUnit[]> => {
    const response = await axiosClient.get<any[]>('/residents/units', {
      params: search ? { search } : undefined,
    });

    return response.data.map((item) => ({
      id: item.id,
      blockStreet: item.block || item.block_street || item.blockStreet || '',
      houseNumber: item.house_number || item.houseNumber || '',
      levelFloor: item.level_floor || item.levelFloor,
      areaCoefficient: item.area_coefficient || item.areaCoefficient || 1.0,
      isHabitated: item.is_habitated ?? item.isHabitated ?? false,
    }));
  },

  // POST /residents/units
  createUnit: async (data: AddUnitFormValues): Promise<ResidentialUnit> => {
    // Estructura exacta del payload requerida por el backend
    const payload = {
      block: data.blockStreet,
      house_number: data.houseNumber,
      area_coefficient: data.areaCoefficient,
    };

    const response = await axiosClient.post<any>('/residents/units', payload);
    const item = response.data;

    // Mapeo del resultado para refrescar el estado local
    return {
      id: item.id || crypto.randomUUID(),
      blockStreet: item.block || item.block_street || data.blockStreet,
      houseNumber: item.house_number || item.houseNumber || data.houseNumber,
      areaCoefficient: item.area_coefficient || item.areaCoefficient || data.areaCoefficient,
      isHabitated: item.is_habitated ?? item.isHabitated ?? data.isHabitated,
    };
  },

  // PATCH /residents/units/:id
  updateUnit: async (id: string, data: AddUnitFormValues): Promise<ResidentialUnit> => {
    // Estructura exacta del payload requerida por el backend
    const payload = {
      block: data.blockStreet,
      house_number: data.houseNumber,
      area_coefficient: data.areaCoefficient,
      is_habitated: data.isHabitated,
    };

    const response = await axiosClient.patch<any>(`/residents/units/${id}`, payload);
    const item = response.data;

    // Mapeo de la respuesta para actualizar la UI en React
    return {
      id: item.id || id,
      blockStreet: item.block || item.block_street || data.blockStreet,
      houseNumber: item.house_number || item.houseNumber || data.houseNumber,
      areaCoefficient: item.area_coefficient || item.areaCoefficient || data.areaCoefficient,
      isHabitated: item.is_habitated ?? item.isHabitated ?? data.isHabitated,
    };
  },

  // PATCH /residential-units/:id/status
  toggleHabitatedStatus: async (id: string, isHabitated: boolean): Promise<void> => {
    await axiosClient.patch(`/residents/units/${id}`, { is_habitated: isHabitated });
  },

  // DELETE /residential-units/:id
  deleteUnit: async (id: string): Promise<void> => {
    await axiosClient.delete(`/residents/units/${id}`);
  },
};