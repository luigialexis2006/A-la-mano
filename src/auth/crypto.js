"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compare = exports.hash = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const hash = (s) => bcryptjs_1.default.hash(s, 12);
exports.hash = hash;
const compare = (p, h) => bcryptjs_1.default.compare(p, h);
exports.compare = compare;
//# sourceMappingURL=crypto.js.map