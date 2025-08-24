"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = authRoutes;
const fastify_1 = require("fastify");
const db_1 = require("../db");
const validators_1 = require("./validators");
const crypto_1 = require("./crypto");
const jwt_1 = require("./jwt");
const uuid_1 = require("uuid");
const guard_1 = require("./guard");
function setRefreshCookie(res, token) {
    res.setCookie("refresh_token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: true, // en dev http: cámbialo a false
        maxAge: 7 * 24 * 60 * 60, // segundos
        path: "/",
    });
}
async function authRoutes(app) {
    app.post("/auth/register", async (req, res) => {
        const parse = validators_1.registerSchema.safeParse(req.body);
        if (!parse.success)
            return res.code(400).send({ error: parse.error.flatten() });
        const { email, password, ...profile } = parse.data;
        const exists = await db_1.prisma.user.findUnique({ where: { email } });
        if (exists)
            return res.code(409).send({ error: "Email ya registrado" });
        const passwordHash = await (0, crypto_1.hash)(password);
        const user = await db_1.prisma.user.create({
            data: { email, passwordHash, ...profile },
            select: { id: true, email: true, rol: true, nombre: true, apellidos: true }
        });
        res.code(201).send({ ok: true, user });
    });
    app.post("/auth/login", async (req, res) => {
        const parse = validators_1.loginSchema.safeParse(req.body);
        if (!parse.success)
            return res.code(400).send({ error: parse.error.flatten() });
        const { email, password } = parse.data;
        const user = await db_1.prisma.user.findUnique({ where: { email } });
        if (!user || !(await (0, crypto_1.compare)(password, user.passwordHash)))
            return res.code(401).send({ error: "Credenciales inválidas" });
        const payload = { sub: user.id, rol: user.rol, email: user.email };
        const accessToken = (0, jwt_1.signAccess)(payload);
        // refresh con rotación
        const jti = (0, uuid_1.v4)();
        const refreshToken = (0, jwt_1.signRefresh)({ ...payload, jti });
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await db_1.prisma.refreshToken.create({
            data: { userId: user.id, jti, expiresAt, userAgent: req.headers["user-agent"], ip: req.ip }
        });
        setRefreshCookie(res, refreshToken);
        res.send({ accessToken, user: { id: user.id, rol: user.rol, email: user.email, nombre: user.nombre } });
    });
    app.post("/auth/refresh", async (req, res) => {
        const token = req.cookies?.refresh_token || req.headers["x-refresh-token"];
        if (!token)
            return res.code(401).send({ error: "Sin refresh token" });
        try {
            const decoded = (0, jwt_1.verifyRefresh)(token);
            const record = await db_1.prisma.refreshToken.findFirst({ where: { userId: decoded.sub, jti: decoded.jti, revoked: false } });
            if (!record)
                return res.code(401).send({ error: "Refresh inválido" });
            // rotación: revocar viejo, emitir nuevo
            await db_1.prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });
            const payload = { sub: decoded.sub, rol: decoded.rol, email: decoded.email };
            const newAccess = (0, jwt_1.signAccess)(payload);
            const newJti = (0, uuid_1.v4)();
            const newRefresh = (0, jwt_1.signRefresh)({ ...payload, jti: newJti });
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            await db_1.prisma.refreshToken.create({ data: { userId: decoded.sub, jti: newJti, expiresAt } });
            setRefreshCookie(res, newRefresh);
            res.send({ accessToken: newAccess });
        }
        catch {
            res.code(401).send({ error: "Refresh inválido" });
        }
    });
    app.post("/auth/logout", async (req, res) => {
        const token = req.cookies?.refresh_token || req.headers["x-refresh-token"];
        if (token) {
            try {
                const decoded = (0, jwt_1.verifyRefresh)(token);
                await db_1.prisma.refreshToken.updateMany({
                    where: { userId: decoded.sub, jti: decoded.jti, revoked: false },
                    data: { revoked: true }
                });
            }
            catch { }
        }
        res.clearCookie("refresh_token", { path: "/" });
        res.send({ ok: true });
    });
    app.get("/auth/me", { preHandler: [guard_1.requireAuth] }, async (req, res) => {
        const user = req.user;
        const found = await db_1.prisma.user.findUnique({
            where: { id: user.sub },
            select: { id: true, email: true, rol: true, nombre: true, apellidos: true, direccion: true, telefono: true, ciudad: true }
        });
        res.send({ user: found });
    });
}
//# sourceMappingURL=routes.js.map