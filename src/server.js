"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const helmet_1 = __importDefault(require("@fastify/helmet"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const rate_limit_1 = __importDefault(require("@fastify/rate-limit"));
const env_1 = require("./env");
const routes_1 = require("./auth/routes");
async function bootstrap() {
    const app = (0, fastify_1.default)({ logger: true });
    await app.register(cors_1.default, { origin: env_1.env.corsOrigin, credentials: true });
    await app.register(helmet_1.default);
    await app.register(cookie_1.default);
    await app.register(rate_limit_1.default, { max: 100, timeWindow: "10 minutes" });
    await app.register(routes_1.authRoutes);
    app.get("/health", async () => ({ ok: true }));
    const port = Number(env_1.env.port);
    await app.listen({ port, host: "0.0.0.0" });
    console.log(`✅ Auth listo en http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=server.js.map