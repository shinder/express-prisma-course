// src/validators/contact.ts
import { z } from "zod";

// 通訊錄項目 Schema(Zod 4 寫法:格式驗證為頂層函式,錯誤訊息參數為 { error })
export const abItemSchema = z.object({
  name: z
    .string({ error: "姓名為必填欄位" })
    .min(2, { error: "姓名至少兩個字" }),
  email: z.email({ error: "格式必須為電郵格式" }),
  birthday: z.iso
    .date({ error: "日期格式: YYYY-MM-DD" })
    .optional()
    .or(z.literal("")),
});

// 由 Schema 推導 TypeScript 型別,不必重複寫介面
export type AbItem = z.infer<typeof abItemSchema>;
