"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
exports.env = {
    port: process.env.PORT ?? "4001",
    dbUrl: process.env.DATABASE_URL,
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExp: process.env.ACCESS_EXPIRES ?? "15m",
    refreshExp: process.env.REFRESH_EXPIRES ?? "7d",
    corsOrigin: process.env.CORS_ORIGIN ?? "*",
    nodeEnv: process.env.NODE_ENV ?? "production",
};
//# sourceMappingURL=env.js.map