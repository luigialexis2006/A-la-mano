import jwt from "jsonwebtoken";
export declare const signAccess: (payload: object) => never;
export declare const signRefresh: (payload: object) => never;
export declare const verifyAccess: (t: string) => string | jwt.JwtPayload;
export declare const verifyRefresh: (t: string) => string | jwt.JwtPayload;
//# sourceMappingURL=jwt.d.ts.map