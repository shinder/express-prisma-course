// src/schemas/auth.ts
import { z } from "zod";

// 登入表單驗證規則
export const loginSchema = z.object({
  email: z.email({ error: "請輸入有效的電子郵件格式" }),
  password: z.string().min(6, { error: "密碼至少需要 6 個字元" }),
});

export type LoginInput = z.infer<typeof loginSchema>;
