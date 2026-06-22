// src/routes/api-jwt-login.ts
import express from "express";
import type { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { prisma } from "../utils/prisma-only.js";
import { loginSchema } from "../schemas/auth.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../middleware/jwt.js";
import type { JwtPayload } from "../interfaces/jwt.js";
import type { ApiResponse } from "../interfaces/api.js";

const router: Router = express.Router();

// POST /api/jwt-login - JWT 登入
router.post("/jwt-login", async (req: Request, res: Response) => {
  try {
    // 1. 驗證輸入資料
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
        error: "帳號或密碼錯誤",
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

    // 4. 建立 JWT Payload(不含敏感資訊)
    const payload: JwtPayload = {
      member_id: member.member_id,
      email: member.email,
      nickname: member.nickname,
      mobile: member.mobile,
    };

    // 5. 生成 JWT Token
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    // 6. 回傳成功回應
    return res.status(200).json({
      success: true,
      data: {
        member: {
          member_id: member.member_id,
          email: member.email,
          nickname: member.nickname,
          mobile: member.mobile,
          create_at: member.create_at,
        },
        token,
      },
      message: "登入成功",
    });
  } catch (error) {
    console.error("JWT 登入錯誤：", error);
    return res.status(500).json({
      success: false,
      error: "伺服器內部錯誤,請稍後再試",
    });
  }
});

// GET /api/jwt-logged-in - 檢查 JWT 狀態
router.get("/jwt-logged-in", async (req: Request, res: Response) => {
  try {
    // 使用 top-level middleware 解析的用戶資訊
    if (req.user) {
      const response: ApiResponse = {
        success: true,
        data: {
          member_id: req.user.member_id,
          email: req.user.email,
          nickname: req.user.nickname,
          mobile: req.user.mobile,
        },
        message: "已登入",
      };
      return res.status(200).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        data: null,
        message: "未登入或 token 無效",
      };
      return res.status(401).json(response);
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "伺服器內部錯誤,請稍後再試",
    });
  }
});

export default router;
