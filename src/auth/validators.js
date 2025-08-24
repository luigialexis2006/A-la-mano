"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    nombre: zod_1.z.string().min(2),
    apellidos: zod_1.z.string().min(2),
    direccion: zod_1.z.string().min(3),
    telefono: zod_1.z.string().min(7),
    ciudad: zod_1.z.string().min(2),
    rol: zod_1.z.enum(["admin", "transportador", "cliente_mayorista", "cliente_normal"]),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
});
//# sourceMappingURL=validators.js.map