import { FastifyReply, FastifyRequest } from "fastify";
export declare function requireAuth(req: FastifyRequest, res: FastifyReply): Promise<undefined>;
export declare function authorize(...roles: string[]): (req: FastifyRequest, res: FastifyReply) => Promise<undefined>;
//# sourceMappingURL=guard.d.ts.map