// routes/users.ts
import express from "express";
import type { Request, Response, Router } from "express";
import { prisma } from "../utils/prisma-only.js";

const router: Router = express.Router();

// ---- CRUD ----

// 建立資料(Create)
router.get("/create", async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.create({
      data: {
        firstName: "John",
        lastName: "Wick",
        email: "john.wick@example.com",
      },
    });
    res.status(200).json(user);
  } catch (e) {
    res.status(400).json({ error: e });
  }
});

// 讀取資料(Read)
router.get("/read{/:user_id}", async (req: Request, res: Response) => {
  // Express 5 選擇性參數型別為 string | string[],先轉成字串再解析
  const user_id = parseInt(String(req.params.user_id ?? ""), 10) || 1;
  const user = await prisma.user.findUnique({
    where: { id: user_id },
  });
  res.status(200).json(user);
});

// 更新資料(Update)
router.get("/update{/:user_id}", async (req: Request, res: Response) => {
  // Express 5 選擇性參數型別為 string | string[],先轉成字串再解析
  const user_id = parseInt(String(req.params.user_id ?? ""), 10) || 1;
  try {
    const user = await prisma.user.update({
      where: { id: user_id },
      data: { lastName: "Doe" },
    });
    res.status(200).json(user);
  } catch (e) {
    res.status(400).json({ error: e });
  }
});

// 刪除資料(Delete)
router.get("/delete{/:user_id}", async (req: Request, res: Response) => {
  // Express 5 選擇性參數型別為 string | string[],先轉成字串再解析
  const user_id = parseInt(String(req.params.user_id ?? ""), 10) || 1;
  try {
    const user = await prisma.user.delete({
      where: { id: user_id },
    });
    res.status(200).json(user);
  } catch (e) {
    res.status(400).json({ error: e });
  }
});

// ---- 交易(Transactions)----

// 1. 直接傳入操作陣列
router.get("/transaction-1", async (req: Request, res: Response) => {
  try {
    const result = await prisma.$transaction([
      prisma.user.create({
        data: {
          firstName: "John",
          lastName: "Doe",
          email: "john1@example.com",
        },
      }),
      prisma.user.create({
        data: {
          firstName: "Johnny",
          lastName: "Doe",
          email: "john2@example.com",
        },
      }),
    ]);
    res.json({ success: true, result });
  } catch (error) {
    console.error("交易失敗,資料已回滾");
    res.status(400).json({ success: false, error });
  }
});

// 2. 使用函式(動態邏輯)
router.get("/transaction-2", async (req: Request, res: Response) => {
  let user, post;
  try {
    await prisma.$transaction(async (tx) => {
      user = await tx.user.create({
        data: {
          firstName: "Shinder",
          lastName: "Lin",
          email: "shinder.lin@gmail.com",
        },
      });
      post = await tx.post.create({
        data: { content: "新貼文 1 內容", author_id: user.id },
      });
    });
    res.json({ success: true, user, post });
  } catch (error) {
    res.status(400).json({ success: false, error });
  }
});

// ---- 批次操作 ----

// 1. 建立多筆資料(createMany)
router.get("/create-many", async (req: Request, res: Response) => {
  try {
    const result = await prisma.user.createMany({
      data: [
        { firstName: "Alice", lastName: "Lin", email: "alice@example.com" },
        { firstName: "Bob", lastName: "Lin", email: "bob@example.com" },
      ],
      skipDuplicates: true, // 遇到唯一鍵衝突時跳過(避免整批失敗)
    });
    res.json({ success: true, result });
  } catch (error) {
    res.status(400).json({ success: false, error });
  }
});

// 2. 更新多筆資料(updateMany)
router.get("/update-many", async (req: Request, res: Response) => {
  try {
    // 將 author_id = 1 的所有貼文,瀏覽次數 +1
    const result = await prisma.post.updateMany({
      where: { author_id: 1 },
      data: { views: { increment: 1 } },
    });
    res.json({ success: true, result });
  } catch (error) {
    res.status(400).json({ success: false, error });
  }
});

// 3. 刪除多筆資料(deleteMany)
router.get("/delete-many", async (req: Request, res: Response) => {
  try {
    // 刪除 author_id = 1 的所有貼文
    const result = await prisma.post.deleteMany({
      where: { author_id: 1 },
    });
    res.json({ success: true, result });
  } catch (error) {
    res.status(400).json({ success: false, error });
  }
});

// ---- 原生查詢(Raw Queries)----

// $queryRaw:執行 SELECT 並回傳結果(參數化避免 SQL 注入)
router.get("/shin", async (req: Request, res: Response) => {
  const email = "shinder.lin@gmail.com";
  const users = await prisma.$queryRaw`
  SELECT * FROM users WHERE email=${email} `;
  res.json(users);
});

// $executeRaw:執行非 SELECT(INSERT/UPDATE/DELETE),回傳受影響的列數
router.get("/exec", async (req: Request, res: Response) => {
  const affectedRows = await prisma.$executeRaw`
  UPDATE users SET first_name = ${"New Name"} WHERE id = ${1}`;
  res.json({ affectedRows });
});

export default router;
