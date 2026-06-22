// routes/try_ab.ts
import express from "express";
import type { Request, Response, Router } from "express";
import { prisma } from "../utils/prisma-only.js";

const router: Router = express.Router();

// 1. where 子句 - 單一條件
router.get("/where-1", async (req: Request, res: Response) => {
  const contacts = await prisma.contact.findMany({
    where: {
      email: "diego75@gmail.com",
    },
  });
  res.json(contacts);
});

// 多個條件(AND)
router.get("/where-2", async (req: Request, res: Response) => {
  const contacts = await prisma.contact.findMany({
    where: {
      email: "diego75@gmail.com",
      name: "李雅婷",
    },
  });
  res.json(contacts);
});

// 邏輯運算子(AND, OR, NOT)
router.get("/where-3", async (req: Request, res: Response) => {
  const beginBirth = new Date("1960-01-01 00:00:00");
  const endBirth = new Date("1970-01-01 00:00:00");
  const contacts = await prisma.contact.findMany({
    where: {
      AND: [
        { birthday: { gte: beginBirth, lt: endBirth } },
        { name: "林柏翰" },
      ],
      NOT: [{ address: "花蓮縣" }],
    },
  });
  res.json(contacts);
});

// 2. 比較運算子(contains / in / gte ...)與 select
router.get("/where-4", async (req: Request, res: Response) => {
  const beginBirth = new Date("1995-01-01 00:00:00");
  const contacts = await prisma.contact.findMany({
    select: {
      ab_id: true,
      name: true,
      email: true,
      mobile: true,
      address: true,
    },
    where: {
      birthday: { gte: beginBirth },
      email: { contains: "@gmail.com" },
      address: { in: ["宜蘭縣", "高雄市"] },
    },
  });
  res.json(contacts);
});

// 3. Null 檢查
router.get("/where-5", async (req: Request, res: Response) => {
  const contacts = await prisma.contact.findMany({
    where: {
      birthday: { equals: null }, // birthday 欄為空值
    },
  });
  res.json(contacts);
});

// 4. 關聯篩選 - 找到擁有 favorites 的 Member
router.get("/where-6", async (req: Request, res: Response) => {
  const members = await prisma.member.findMany({
    where: {
      favorites: { some: {} },
    },
  });
  res.json(members);
});

// 找到沒有 favorites 資料的 Member
router.get("/where-7", async (req: Request, res: Response) => {
  const members = await prisma.member.findMany({
    where: {
      favorites: { none: {} },
    },
  });
  res.json(members);
});

// 5. 排序(Order By)
router.get("/order-by", async (req: Request, res: Response) => {
  const contacts = await prisma.contact.findMany({
    where: {
      name: { in: ["劉佳穎", "鄭雅筑", "林柏翰"] },
    },
    orderBy: [{ name: "asc" }, { birthday: "desc" }],
  });
  res.json(contacts);
});

// 6. 分頁(Take & Skip)
router.get("/take-skip{/:page}", async (req: Request, res: Response) => {
  const perPage = 12;
  // Express 5 選擇性參數型別為 string | string[],先轉成字串再解析
  let page = parseInt(String(req.params.page ?? ""), 10);
  if (!page || page < 1) {
    page = 1;
  }
  const contacts = await prisma.contact.findMany({
    take: perPage, // 回傳前幾筆記錄
    skip: (page - 1) * perPage, // 跳過前幾筆記錄
    orderBy: { ab_id: "desc" },
  });
  res.json(contacts);
});

// 7. 包含/排除欄位(Select & Include)
router.get("/include", async (req: Request, res: Response) => {
  const members = await prisma.member.findMany({
    where: {
      favorites: { some: {} },
    },
    include: {
      // Member 包含 favorites 資料
      favorites: {
        include: {
          // favorite 資料包含 contact 資料
          contact: true,
        },
      },
    },
  });
  res.json(members);
});

// 8. 聚合查詢(Aggregates)
router.get("/count", async (req: Request, res: Response) => {
  const totalContacts = await prisma.contact.count();
  const aggregate = await prisma.contact.aggregate({
    _avg: { ab_id: true },
    _count: { ab_id: true },
    _sum: { ab_id: true },
    _min: { ab_id: true },
    _max: { ab_id: true },
  });
  res.json({ totalContacts, aggregate });
});

export default router;
