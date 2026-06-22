// 匯入套件及型別定義(類別、介面)
import express from "express";
// verbatimModuleSyntax 為 true 時,型別 import 必須明確標示
import type { Request, Response } from "express";
// 載入環境變數設定檔
import "dotenv/config";
// 路由
import usersRouter from "./routes/users.js";
import tryABRouter from "./routes/try_ab.js";
import tryPagesRouter from "./routes/try_pages.js";
import tryZodRouter from "./routes/try_zod.js";

// 建立伺服器主物件
const app = express();

// 設定靜態內容資料夾
app.use(express.static("public"));
// 解析 JSON body 的中介軟體
app.use(express.json());
// 解析 URL-encoded body 的中介軟體
app.use(express.urlencoded({ extended: true }));

// 網站根目錄頁面
app.get("/", (req: Request, res: Response) => {
  res.send("歡迎來到 Express + TS !");
});

// 掛載路由
app.use("/users", usersRouter);
app.use("/try-ab", tryABRouter);
app.use("/try-pages", tryPagesRouter);
app.use("/try-zod", tryZodRouter);

const port = Number(process.env.PORT) || 3002;
app.listen(port, () => {
  console.log(`Express + TS 啟動 http://localhost:${port}`);
});
