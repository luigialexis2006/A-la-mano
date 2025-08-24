import { z } from "zod";
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    nombre: z.ZodString;
    apellidos: z.ZodString;
    direccion: z.ZodString;
    telefono: z.ZodString;
    ciudad: z.ZodString;
    rol: z.ZodEnum<{
        admin: "admin";
        transportador: "transportador";
        cliente_mayorista: "cliente_mayorista";
        cliente_normal: "cliente_normal";
    }>;
}, z.core.$strip>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
//# sourceMappingURL=validators.d.ts.map