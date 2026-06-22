// 匯入套件及型別定義(類別、介面)
import express from "express";
// verbatimModuleSyntax 為 true 時,型別 import 必須明確標示
import type { Request, Response, NextFunction } from "express";
// 載入環境變數設定檔
import "dotenv/config";
// CORS
import cors from "cors";
// Session(SessionData 型別由 src/types/session.d.ts 擴展,tsconfig 自動納入)
import session from "express-session";
import sessionFileStore from "session-file-store";
// 路由
import usersRouter from "./routes/users.js";
import tryABRouter from "./routes/try_ab.js";
import tryPagesRouter from "./routes/try_pages.js";
import tryZodRouter from "./routes/try_zod.js";
import apiContactsRouter from "./routes/api-contacts.js";
import apiLoginRouter from "./routes/api-login.js";
import apiJwtLoginRouter from "./routes/api-jwt-login.js";
import { jwtParseMiddleware } from "./middleware/jwt.js";

const FileStore = sessionFileStore(session);

// 建立伺服器主物件
const app = express();

// CORS 白名單設定
const allowedOrigins = [
  "http://localhost:3000", // React 開發伺服器
  "http://localhost:3001", // 另一個前端開發埠
  "http://localhost:5173", // Vite 開發伺服器
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
  // 生產環境域名
  process.env.FRONTEND_URL || "https://your-production-domain.com",
];

const corsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) {
    // 允許沒有 origin 的請求(例如行動 App、Postman、curl)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy: Origin ${origin} is not allowed`));
    }
  },
  credentials: true, // 允許攜帶 cookies 與認證資訊
  optionsSuccessStatus: 200, // 部分舊版瀏覽器無法正確處理 204
};

// 套用 CORS 設定(cors 套件會自動處理 OPTIONS preflight 請求)
app.use(cors(corsOptions));

// 設定靜態內容資料夾
app.use(express.static("public"));
// 解析 JSON body 的中介軟體
app.use(express.json());
// 解析 URL-encoded body 的中介軟體
app.use(express.urlencoded({ extended: true }));

// 設定 Express Session(以檔案儲存 session 資料)
app.use(
  session({
    saveUninitialized: false, // 新用戶未使用到 session 時不建立 session 與發 cookie
    resave: false, // 沒變更內容不強制回存
    secret: process.env.SESSION_SECRET || "development-session-secret",
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 小時
      secure: process.env.NODE_ENV === "production",
      httpOnly: true, // 防止 XSS 讀取 cookie
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
    store: new FileStore({
      path: process.env.SESSION_PATH || "./sessions",
      ttl: 86400, // 24 小時過期
    }),
  }),
);

// 讓所有 EJS 模板都能使用 session 變數
app.use((req: Request, res: Response, next: NextFunction) => {
  res.locals.session = req.session;
  next();
});

// JWT 解析中介軟體(可選性):有 token 則解析並掛載到 req.user
app.use(jwtParseMiddleware);

// 網站根目錄頁面
app.get("/", (req: Request, res: Response) => {
  res.send("歡迎來到 Express + TS !");
});

// 掛載路由
app.use("/users", usersRouter);
app.use("/try-ab", tryABRouter);
app.use("/try-pages", tryPagesRouter);
app.use("/try-zod", tryZodRouter);
app.use("/api/contacts", apiContactsRouter);
app.use("/api", apiLoginRouter);
app.use("/api", apiJwtLoginRouter);

const port = Number(process.env.PORT) || 3002;
app.listen(port, () => {
  console.log(`Express + TS 啟動 http://localhost:${port}`);
});
