// src/components/properties/unitsSchema.ts
import { z } from 'zod';

export const addUnitSchema = z.object({
  blockStreet: z.string().min(1, 'El nombre de la calle/bloque es obligatorio'),
  houseNumber: z.string().min(1, 'El número de casa/unidad es obligatorio'),
  areaCoefficient: z
    .number({ message: 'Debe ingresar un valor numérico válido' }) // <-- Cambiado de invalid_type_error a message
    .positive('El coeficiente debe ser un número positivo'),
  isHabitated: z.boolean(),
});

export type AddUnitFormValues = z.infer<typeof addUnitSchema>;