// src/types/unitAssignment.ts
export interface UnassignedResident {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  residentType: 'Propietario' | 'Arrendatario';
  avatarUrl?: string;
}

export interface AssignedUnit {
  id: string;
  block: string;
  houseNumber: string;
  areaCoefficient: number;
  isOccupied: boolean;
  assignedResident?: {
    id: string;
    name: string;
    type: 'Propietario' | 'Arrendatario';
    avatarUrl?: string;
  };
  startDate?: string;
  isActiveStatus?: boolean;
}

export interface AssignmentMetrics {
  totalConnections: number;
  occupiedUnits: number;
  availableUnits: number;
  occupancyRate: number;
}