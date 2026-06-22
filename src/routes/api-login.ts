// src/routes/api-login.ts
import express from "express";
import type { Request, Response, Router } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../utils/prisma-only.js";
import { loginSchema } from "../schemas/auth.js";
import { setSessionDataAsync } from "../utils/session-utils.js";

const router: Router = express.Router();

// POST /api/login - 使用者登入
router.post("/login", async (req: Request, res: Response) => {
  try {
    // 1. 驗證輸入資料(safeParse 不拋錯,回傳結果物件)
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: "資料驗證失敗",
        issues: result.error.issues,
      });
    }
    const { email, password } = result.data;

    // 2. 查詢會員資料
    const member = await prisma.member.findUnique({ where: { email } });
    if (!member) {
      return res.status(401).json({
        success: false,
        error: "帳號或密碼錯誤", // 統一訊息,避免洩漏帳號是否存在
      });
    }

    // 3. 驗證密碼
    const isPasswordValid = await bcrypt.compare(password, member.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "帳號或密碼錯誤",
      });
    }

    // 4. 成功登入,設定 session
    await setSessionDataAsync(req, {
      member: {
        member_id: member.member_id,
        email: member.email,
        nickname: member.nickname,
        mobile: member.mobile,
      },
    });

    // 5. 回傳成功回應(排除敏感資訊)
    return res.status(200).json({
      success: true,
      data: {
        member_id: member.member_id,
        email: member.email,
        nickname: member.nickname,
        mobile: member.mobile,
        create_at: member.create_at,
      },
      message: "登入成功",
    });
  } catch (error) {
    console.error("登入錯誤：", error);
    return res.status(500).json({
      success: false,
      error: "伺服器內部錯誤,請稍後再試",
    });
  }
});

// GET /api/logged-in - 檢查登入狀態
router.get("/logged-in", (req: Request, res: Response) => {
  if (req.session.member) {
    return res.status(200).json({
      success: true,
      data: req.session.member,
      message: "已登入",
    });
  }
  return res.status(200).json({
    success: false,
    data: null,
    message: "未登入",
  });
});

// POST /api/logout - 使用者登出
router.post("/logout", (req: Request, res: Response) => {
  if (!req.session.member) {
    return res.status(200).json({
      success: false,
      data: null,
      message: "您尚未登入",
    });
  }

  // 完整銷毀 session(會一併刪除儲存層的紀錄)
  req.session.destroy((err) => {
    if (err) {
      console.error("登出錯誤：", err);
      return res.status(500).json({
        success: false,
        error: "登出過程中發生錯誤,請稍後再試",
      });
    }
    res.clearCookie("connect.sid");
    return res.status(200).json({
      success: true,
      data: null,
      message: "登出成功",
    });
  });
});

export default router;
