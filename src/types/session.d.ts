// src/types/session.d.ts
import "express-session";

// 透過 module augmentation 擴展 SessionData 型別,
// 之後即可直接以強型別存取 req.session.member
declare module "express-session" {
  interface SessionData {
    member?: {
      member_id: number;
      email: string;
      nickname: string;
      mobile: string | null;
    };
  }
}
