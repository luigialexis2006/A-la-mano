"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRefresh = exports.verifyAccess = exports.signRefresh = exports.signAccess = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../env");
const signAccess = (payload) => jsonwebtoken_1.default.sign(payload, env_1.env.accessSecret, { expiresIn: env_1.env.accessExp });
exports.signAccess = signAccess;
const signRefresh = (payload) => jsonwebtoken_1.default.sign(payload, env_1.env.refreshSecret, { expiresIn: env_1.env.refreshExp });
exports.signRefresh = signRefresh;
const verifyAccess = (t) => jsonwebtoken_1.default.verify(t, env_1.env.accessSecret);
exports.verifyAccess = verifyAccess;
const verifyRefresh = (t) => jsonwebtoken_1.default.verify(t, env_1.env.refreshSecret);
exports.verifyRefresh = verifyRefresh;
//# sourceMappingURL=jwt.js.map