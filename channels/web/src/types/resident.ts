// src/types/resident.ts
export type ResidentType = 'Arrendatario' | 'Propietario';

export interface Resident {
  id: string;
  firstName: string;
  lastName: string;
  documentId: string;
  phone: string;
  residentType: ResidentType;
}