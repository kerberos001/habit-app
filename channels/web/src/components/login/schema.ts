// src/components/login/schema.ts
import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .nonempty('El usuario es obligatorio'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .nonempty('La contraseña es obligatoria'),
  keepLoggedIn: z.boolean(), // Eliminamos .default(false)
});

export type LoginFormValues = z.infer<typeof loginSchema>;