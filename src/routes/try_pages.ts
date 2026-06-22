// routes/try_pages.ts
import express from "express";
import type { Request, Response, Router } from "express";
import { prisma } from "../utils/prisma-pagination.js";

const router: Router = express.Router();

// Offset-based 分頁(偏移量分頁)
router.get("/offset", async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;

  const [contacts, meta] = await prisma.contact
    .paginate({
      orderBy: { created_at: "desc" },
    })
    .withPages({ limit, page });

  res.json({ success: true, contacts, meta });
});

// Cursor-based 分頁(游標分頁,適合大型資料集)
router.get("/cursor", async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const after = req.query.after as string;

  // exactOptionalPropertyTypes 下不可顯式傳 undefined,有值才帶入 after
  const cursorOptions: { limit: number; after?: string } = { limit };
  if (after) cursorOptions.after = after;

  const [contacts, meta] = await prisma.contact
    .paginate({
      orderBy: { ab_id: "asc" },
    })
    .withCursor(cursorOptions);

  res.json({ success: true, contacts, meta });
});

export default router;
