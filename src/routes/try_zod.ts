// routes/try_zod.ts
import express from "express";
import type { Request, Response, Router } from "express";
import { abItemSchema } from "../validators/contact.js";

const router: Router = express.Router();

// 以 Zod 驗證傳入的 req.body(safeParse 不拋錯,回傳結果物件)
router.post("/contacts", (req: Request, res: Response) => {
  const result = abItemSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      issues: result.error.issues,
    });
  }

  // result.data 是「驗證並清理過」的資料,型別正確
  // ... 後續寫入資料庫
  return res.json({ success: true, data: result.data });
});

export default router;
