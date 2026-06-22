// src/middleware/jwt.ts
import "dotenv/config";
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "../interfaces/jwt.js";

// 擴展 Express Request,讓 req.user 具型別安全
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// JWT 設定
export const JWT_SECRET: string =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
export const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || "24h";

// JWT 解析中介軟體(可選性驗證):有 token 則解析,沒有也不拋錯
export const jwtParseMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authorization = req.headers.authorization;

  if (authorization && authorization.startsWith("Bearer ")) {
    const token = authorization.substring(7); // 移除 "Bearer " 前綴

    try {
      // 解析 JWT token,成功才掛載到型別安全的 req.user
      const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
      req.user = decoded;
    } catch (error) {
      // JWT 無效或過期,但不拋錯,只是不設定 req.user
      console.warn(
        "JWT 驗證失敗:",
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  }

  // 沒有有效 token 時,req.user 維持 undefined,交由 requireAuth 等後續判斷
  next();
};

// 必要認證中介軟體
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "需要登入才能存取此資源",
      message: "請提供有效的 JWT token",
    });
  }

  next();
};
