import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  nombre: z.string().min(2),
  apellidos: z.string().min(2),
  direccion: z.string().min(3),
  telefono: z.string().min(7),
  ciudad: z.string().min(2),
  rol: z.enum(["admin","transportador","cliente_mayorista","cliente_normal"]),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
