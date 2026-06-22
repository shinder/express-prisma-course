// src/utils/prisma-pagination.ts
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { pagination } from "prisma-extension-pagination";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);

export const prisma = new PrismaClient({ adapter }).$extends(
  pagination({
    pages: {
      limit: 25, // 預設每頁筆數
      includePageCount: true, // 是否包含總頁數
    },
    cursor: {
      limit: 10, // cursor 分頁預設筆數
      getCursor(record: any) {
        // ab_id 是主鍵,保證唯一性
        return record.ab_id.toString();
      },
      parseCursor(cursor: string) {
        return { ab_id: parseInt(cursor, 10) };
      },
    },
  }),
);
