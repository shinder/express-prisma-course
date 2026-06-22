// src/utils/prisma-only.ts
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

// Prisma 7 須透過 driver adapter 連線資料庫
const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);

export const prisma = new PrismaClient({ adapter });

// 程序結束前優雅關閉資料庫連線
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});
