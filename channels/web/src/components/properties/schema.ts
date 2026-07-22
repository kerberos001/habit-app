// src/components/properties/schema.ts
import { z } from 'zod';

export const addResidentSchema = z.object({
  firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').nonempty('El nombre es obligatorio'),
  lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres').nonempty('El apellido es obligatorio'),
  documentId: z.string().nonempty('El documento de identidad es obligatorio'),
  phone: z.string().nonempty('El número de teléfono es obligatorio'),  
  residentType: z.enum(['Arrendatario', 'Propietario'], {
    message: 'Seleccione un tipo de residente válido',
  }),
});

export type AddResidentFormValues = z.infer<typeof addResidentSchema>;