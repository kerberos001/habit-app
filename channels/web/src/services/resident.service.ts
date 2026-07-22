// src/services/resident.service.ts
import { axiosClient } from '../api/axiosClient';
import type { AddResidentFormValues } from '../components/properties/schema';
import type { Resident } from '../types/resident';

export interface ResidentQueryParams {
  search?: string;
  type?: 'TENANT' | 'OWNER' | '';
  status?: 'active' | 'inactive' | '';
}

export const residentService = {
  getResidents: async (params: ResidentQueryParams): Promise<Resident[]> => {
    // Eliminamos los parámetros vacíos antes de enviar la petición
    const cleanedParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== '')
    );

    const response = await axiosClient.get<any[]>('/residents', {
      params: cleanedParams,
    });

    // Mapeamos la respuesta del backend (ej: type: 'TENANT') al formato de nuestra UI
    return response.data.map((item) => ({
      id: item.id,
      firstName: item.firstName || item.first_name,
      lastName: item.lastName || item.last_name,
      documentId: item.documentId || item.document_id,
      phone: item.phone,
      residentType: item.type === 'TENANT' ? 'Arrendatario' : 'Propietario',
    }));
  },
  createResident: async (data: AddResidentFormValues): Promise<Resident> => {
    // Transformar el payload de la UI al formato estricto del Backend
    const payload = {
      first_name: data.firstName,
      last_name: data.lastName,
      document_id: data.documentId,
      phone: data.phone,
      resident_type: data.residentType === 'Arrendatario' ? 'TENANT' : 'OWNER',
    };

    const response = await axiosClient.post<any>('/residents', payload);
    const item = response.data;

    // Retornamos el objeto mapeado al formato que utiliza tu interfaz local
    return {
      id: item.id,
      firstName: item.firstName || item.first_name,
      lastName: item.lastName || item.last_name,
      documentId: item.documentId || item.document_id,
      phone: item.phone,
      residentType: item.resident_type === 'TENANT' ? 'Arrendatario' : 'Propietario',
    };
  },
  deleteResident: async (id: string): Promise<void> => {
    await axiosClient.delete(`/residents/${id}`);
  },

};