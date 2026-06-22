// src/interfaces/jwt.ts
export interface JwtPayload {
  member_id: number;
  email: string;
  nickname: string;
  mobile: string | null;
}
