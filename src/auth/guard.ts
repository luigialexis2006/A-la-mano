import { FastifyReply, FastifyRequest } from "fastify";
import { verifyAccess } from "./jwt";

export async function requireAuth(req: FastifyRequest, res: FastifyReply) {
  const h = req.headers.authorization;
  const token = h?.startsWith("Bearer ") ? h.slice(7) : undefined;
  if (!token) return res.code(401).send({ error: "No autorizado" });
  try {
    const decoded = verifyAccess(token) as any;
    (req as any).user = decoded;
  } catch {
    return res.code(401).send({ error: "Token inválido o expirado" });
  }
}

export function authorize(...roles: string[]) {
  return async (req: FastifyRequest, res: FastifyReply) => {
    const user = (req as any).user as { rol?: string };
    if (!user?.rol || !roles.includes(user.rol!)) {
      return res.code(403).send({ error: "Prohibido" });
    }
  };
}
