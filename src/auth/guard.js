"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.authorize = authorize;
const fastify_1 = require("fastify");
const jwt_1 = require("./jwt");
async function requireAuth(req, res) {
    const h = req.headers.authorization;
    const token = h?.startsWith("Bearer ") ? h.slice(7) : undefined;
    if (!token)
        return res.code(401).send({ error: "No autorizado" });
    try {
        const decoded = (0, jwt_1.verifyAccess)(token);
        req.user = decoded;
    }
    catch {
        return res.code(401).send({ error: "Token inválido o expirado" });
    }
}
function authorize(...roles) {
    return async (req, res) => {
        const user = req.user;
        if (!user?.rol || !roles.includes(user.rol)) {
            return res.code(403).send({ error: "Prohibido" });
        }
    };
}
//# sourceMappingURL=guard.js.map