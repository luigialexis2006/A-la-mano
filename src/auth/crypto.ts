import bcrypt from "bcryptjs";
export const hash = (s: string) => bcrypt.hash(s, 12);
export const compare = (p: string, h: string) => bcrypt.compare(p, h);
