export interface ResidentialUnit {
  id: string;
  blockStreet: string;
  houseNumber: string;
  levelFloor?: string; // <-- Nuevo campo del diseño
  areaCoefficient: number;
  isHabitated: boolean;
}