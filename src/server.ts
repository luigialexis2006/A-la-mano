import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import { env } from "./env";
import { authRoutes } from "./auth/routes";

async function bootstrap() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: env.corsOrigin, credentials: true });
  await app.register(helmet);
  await app.register(cookie);
  await app.register(rateLimit, { max: 100, timeWindow: "10 minutes" });

  await app.register(authRoutes);

  app.get("/health", async () => ({ ok: true }));

  const port = Number(env.port);
  await app.listen({ port, host: "0.0.0.0" });
  console.log(`✅ Auth listo en http://localhost:${port}`);
}

bootstrap();
