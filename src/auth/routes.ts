import { FastifyInstance } from "fastify";
import { prisma } from "../db";
import { registerSchema, loginSchema } from "./validators";
import { hash, compare } from "./crypto";
import { signAccess, signRefresh, verifyRefresh } from "./jwt";
import { v4 as uuid } from "uuid";
import { requireAuth } from "./guard";

function setRefreshCookie(res: any, token: string) {
  res.setCookie("refresh_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,               // en dev http: cámbialo a false
    maxAge: 7 * 24 * 60 * 60,   // segundos
    path: "/",
  });
}

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/register", async (req, res) => {
    const parse = registerSchema.safeParse(req.body);
    if (!parse.success) return res.code(400).send({ error: parse.error.flatten() });

    const { email, password, ...profile } = parse.data;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.code(409).send({ error: "Email ya registrado" });

    const passwordHash = await hash(password);
    const user = await prisma.user.create({
      data: { email, passwordHash, ...profile },
      select: { id: true, email: true, rol: true, nombre: true, apellidos: true }
    });

    res.code(201).send({ ok: true, user });
  });

  app.post("/auth/login", async (req, res) => {
    const parse = loginSchema.safeParse(req.body);
    if (!parse.success) return res.code(400).send({ error: parse.error.flatten() });

    const { email, password } = parse.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await compare(password, user.passwordHash)))
      return res.code(401).send({ error: "Credenciales inválidas" });

    const payload = { sub: user.id, rol: user.rol, email: user.email };
    const accessToken = signAccess(payload);

    // refresh con rotación
    const jti = uuid();
    const refreshToken = signRefresh({ ...payload, jti });
    const expiresAt = new Date(Date.now() + 7*24*60*60*1000);

    await prisma.refreshToken.create({
      data: { userId: user.id, jti, expiresAt, userAgent: req.headers["user-agent"], ip: req.ip }
    });

    setRefreshCookie(res, refreshToken);
    res.send({ accessToken, user: { id: user.id, rol: user.rol, email: user.email, nombre: user.nombre } });
  });

  app.post("/auth/refresh", async (req, res) => {
    const token = (req.cookies as any)?.refresh_token || (req.headers["x-refresh-token"] as string | undefined);
    if (!token) return res.code(401).send({ error: "Sin refresh token" });
    try {
      const decoded = verifyRefresh(token) as any;
      const record = await prisma.refreshToken.findFirst({ where: { userId: decoded.sub, jti: decoded.jti, revoked: false } });
      if (!record) return res.code(401).send({ error: "Refresh inválido" });

      // rotación: revocar viejo, emitir nuevo
      await prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });

      const payload = { sub: decoded.sub, rol: decoded.rol, email: decoded.email };
      const newAccess = signAccess(payload);

      const newJti = uuid();
      const newRefresh = signRefresh({ ...payload, jti: newJti });
      const expiresAt = new Date(Date.now() + 7*24*60*60*1000);
      await prisma.refreshToken.create({ data: { userId: decoded.sub, jti: newJti, expiresAt } });

      setRefreshCookie(res, newRefresh);
      res.send({ accessToken: newAccess });
    } catch {
      res.code(401).send({ error: "Refresh inválido" });
    }
  });

  app.post("/auth/logout", async (req, res) => {
    const token = (req.cookies as any)?.refresh_token || (req.headers["x-refresh-token"] as string | undefined);
    if (token) {
      try {
        const decoded = verifyRefresh(token) as any;
        await prisma.refreshToken.updateMany({
          where: { userId: decoded.sub, jti: decoded.jti, revoked: false },
          data: { revoked: true }
        });
      } catch {}
    }
    res.clearCookie("refresh_token", { path: "/" });
    res.send({ ok: true });
  });

  app.get("/auth/me", { preHandler: [requireAuth] }, async (req, res) => {
    const user = (req as any).user as { sub: string };
    const found = await prisma.user.findUnique({
      where: { id: user.sub },
      select: { id: true, email: true, rol: true, nombre: true, apellidos: true, direccion: true, telefono: true, ciudad: true }
    });
    res.send({ user: found });
  });
}
