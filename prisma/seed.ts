// prisma/seed.ts - 建立可供登入測試的會員帳號
import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password_hash = await bcrypt.hash("123456", 12);
  const member = await prisma.member.upsert({
    where: { email: "test@test.com" },
    update: { password_hash, nickname: "測試帳號", mobile: "0900000000" },
    create: {
      email: "test@test.com",
      password_hash,
      nickname: "測試帳號",
      mobile: "0900000000",
      create_at: new Date(),
    },
  });
  console.log("已建立/更新測試會員:", member.email, "(密碼: 123456)");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
