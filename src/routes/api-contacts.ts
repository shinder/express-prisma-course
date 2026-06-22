// src/routes/api-contacts.ts
import express from "express";
import type { Request, Response, Router } from "express";
import { prisma } from "../utils/prisma-pagination.js";
import { abItemSchema } from "../validators/contact.js";

const router: Router = express.Router();

// 將 Zod 驗證後的 birthday(可為有效日期字串、空字串或 undefined)轉成 Date | null
function toBirthday(birthday: string | undefined): Date | null {
  return birthday ? new Date(birthday) : null;
}

// GET /api/contacts - 取得所有聯絡人列表(含分頁)
router.get("/", async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 20;

    const [data, meta] = await prisma.contact
      .paginate({
        orderBy: { ab_id: "asc" },
      })
      .withPages({ limit, page });

    res.json({ success: true, data, meta: { ...meta, limit } });
  } catch (error) {
    console.error("取得聯絡人列表失敗：", error);
    res.status(500).json({ success: false, error: "取得聯絡人列表失敗" });
  }
});

// GET /api/contacts/:ab_id - 取得單一聯絡人資料
router.get("/:ab_id", async (req: Request, res: Response) => {
  const ab_id = parseInt(String(req.params.ab_id), 10);
  if (isNaN(ab_id)) {
    return res.status(400).json({ success: false, error: "無效的聯絡人編號" });
  }

  try {
    const contact = await prisma.contact.findUnique({ where: { ab_id } });
    if (!contact) {
      return res.status(404).json({ success: false, error: "找不到該聯絡人" });
    }
    return res.json({ success: true, data: contact });
  } catch (error) {
    console.error("取得聯絡人失敗：", error);
    return res.status(500).json({ success: false, error: "取得聯絡人失敗" });
  }
});

// POST /api/contacts - 新增聯絡人
router.post("/", async (req: Request, res: Response) => {
  const result = abItemSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: "資料驗證失敗",
      issues: result.error.issues,
    });
  }

  try {
    const { name, email, birthday } = result.data;
    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        mobile: (req.body.mobile as string) ?? "",
        address: (req.body.address as string) ?? "",
        birthday: toBirthday(birthday),
      },
    });
    return res.status(201).json({
      success: true,
      data: contact,
      message: "聯絡人新增成功",
    });
  } catch (error) {
    console.error("新增聯絡人失敗：", error);
    return res.status(500).json({ success: false, error: "新增聯絡人失敗" });
  }
});

// PUT /api/contacts/:ab_id - 更新聯絡人資料
router.put("/:ab_id", async (req: Request, res: Response) => {
  const ab_id = parseInt(String(req.params.ab_id), 10);
  if (isNaN(ab_id)) {
    return res.status(400).json({ success: false, error: "無效的聯絡人 ID" });
  }

  const result = abItemSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: "資料驗證失敗",
      issues: result.error.issues,
    });
  }

  try {
    const existing = await prisma.contact.findUnique({ where: { ab_id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: "找不到該聯絡人" });
    }

    const { name, email, birthday } = result.data;
    const contact = await prisma.contact.update({
      where: { ab_id },
      data: {
        name,
        email,
        mobile: (req.body.mobile as string) ?? "",
        address: (req.body.address as string) ?? "",
        birthday: toBirthday(birthday),
      },
    });
    return res.json({
      success: true,
      data: contact,
      message: "聯絡人更新成功",
    });
  } catch (error) {
    console.error("更新聯絡人失敗：", error);
    return res.status(500).json({ success: false, error: "更新聯絡人失敗" });
  }
});

// DELETE /api/contacts/:ab_id - 刪除聯絡人
router.delete("/:ab_id", async (req: Request, res: Response) => {
  const ab_id = parseInt(String(req.params.ab_id), 10);
  if (isNaN(ab_id)) {
    return res.status(400).json({ success: false, error: "無效的聯絡人 ID" });
  }

  try {
    const existing = await prisma.contact.findUnique({ where: { ab_id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: "找不到該聯絡人" });
    }

    await prisma.contact.delete({ where: { ab_id } });
    return res.json({
      success: true,
      message: "聯絡人刪除成功",
      data: { ab_id: existing.ab_id, name: existing.name },
    });
  } catch (error) {
    console.error("刪除聯絡人失敗：", error);
    return res.status(500).json({ success: false, error: "刪除聯絡人失敗" });
  }
});

export default router;
