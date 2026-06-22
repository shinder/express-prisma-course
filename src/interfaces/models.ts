// src/interfaces/models.ts
export interface Member {
  member_id: number;
  email: string;
  password_hash: string; // 不直接儲存明文密碼
  mobile: string | null;
  nickname: string;
  create_at: Date;
}
