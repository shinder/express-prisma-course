# Express + TypeScript + Prisma 教學範例專案

依照講義《Node/Express 使用 TypeScript 和 Prisma》逐單元實作的完整後端網站範例。
涵蓋 Express 5、Prisma 7(driver adapter)、分頁、Zod 驗證、Session、CORS、RESTful API、Session 登入與 JWT 認證。

## 技術堆疊

- **Express 5** + **TypeScript**(ESM,`module: nodenext`,strict)
- **Prisma 7**:`prisma-client` generator + `@prisma/adapter-mariadb` driver adapter
- **MySQL / MariaDB** 資料庫
- **prisma-extension-pagination**:偏移量與游標分頁
- **Zod 4**:資料驗證
- **express-session** + **session-file-store**:檔案式 Session
- **cors**:CORS 白名單
- **bcrypt**:密碼雜湊比對
- **jsonwebtoken**:JWT 認證
- **Tailwind CSS** + **daisyUI**:前端樣式

## 環境需求

- Node.js 20+(本專案以 Node 24 開發)
- pnpm
- MySQL / MariaDB

## 安裝與設定

```bash
# 1. 安裝相依套件
pnpm install

# 2. 建立環境變數檔(複製範本後修改)
cp .env.example .env
# 編輯 .env 設定 DATABASE_URL、SESSION_SECRET、JWT_SECRET 等

# 3. 建立資料庫(以 shin_course 為例)
#    請先在 MySQL/MariaDB 建立對應的資料庫

# 4. 執行 Prisma 遷移建立資料表
pnpm exec prisma migrate dev

# 5. 產生 Prisma Client(Prisma 7 遷移後須手動產生)
pnpm exec prisma generate

# 6. 建立測試會員(test@test.com / 123456)
pnpm run seed
```

> **時區注意**:若 MariaDB 未載入 IANA 時區表,`DATABASE_URL` 的 `timezone`
> 請改用數值偏移(例如 `%2B08:00`,即 `+08:00`),而非 `Asia/Taipei`。

## 啟動

```bash
pnpm dev      # 開發模式(tsx watch + Tailwind watch)
pnpm build    # 編譯成 dist/
pnpm start    # 以 node 執行編譯後的 dist/index.js
```

預設埠號 `3002`(可由 `.env` 的 `PORT` 調整)。

## 路由總覽(對應講義單元)

### 單元二:Prisma CRUD 與查詢

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| GET | `/users/create` | 建立資料(Create) |
| GET | `/users/read{/:user_id}` | 讀取資料(Read) |
| GET | `/users/update{/:user_id}` | 更新資料(Update) |
| GET | `/users/delete{/:user_id}` | 刪除資料(Delete) |
| GET | `/users/transaction-1` | 交易(操作陣列) |
| GET | `/users/transaction-2` | 交易(函式) |
| GET | `/users/create-many` `/update-many` `/delete-many` | 批次操作 |
| GET | `/users/shin` | 原生查詢 `$queryRaw` |
| GET | `/try-ab/where-1` ~ `where-7` | 條件查詢、邏輯運算子、null 檢查、關聯篩選 |
| GET | `/try-ab/order-by` `/take-skip{/:page}` `/include` `/count` | 排序、分頁、include、聚合 |

### 單元三:分頁

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| GET | `/try-pages/offset?page=&limit=` | 偏移量分頁 |
| GET | `/try-pages/cursor?limit=&after=` | 游標分頁 |

### 單元四:Zod 驗證

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| POST | `/try-zod/contacts` | 以 Zod safeParse 驗證 body |

### 單元七:RESTful 聯絡人 API

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| GET | `/api/contacts?page=&limit=` | 分頁列表 |
| GET | `/api/contacts/:ab_id` | 取得單一聯絡人 |
| POST | `/api/contacts` | 新增聯絡人 |
| PUT | `/api/contacts/:ab_id` | 更新聯絡人 |
| DELETE | `/api/contacts/:ab_id` | 刪除聯絡人 |

### 單元八:Session 登入

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| POST | `/api/login` | 登入並建立 Session |
| GET | `/api/logged-in` | 檢查登入狀態 |
| POST | `/api/logout` | 登出並銷毀 Session |

### 單元九:JWT 認證

| 方法 | 路徑 | 說明 |
| ---- | ---- | ---- |
| POST | `/api/jwt-login` | JWT 登入,回傳 token |
| GET | `/api/jwt-logged-in` | 以 `Authorization: Bearer <token>` 檢查狀態 |

## 測試帳號

| Email | 密碼 |
| ----- | ---- |
| `test@test.com` | `123456` |

(由 `pnpm run seed` 建立)

## 專案結構

```txt
.
├── prisma/
│   ├── schema.prisma        # 資料模型(User/Post/Member/Contact/ContactFavorite)
│   ├── migrations/          # 遷移檔
│   └── seed.ts              # 測試會員種子
├── prisma.config.ts         # Prisma 7 設定(datasource、seed)
├── src/
│   ├── index.ts             # 主程式(middleware、路由掛載)
│   ├── css/app.css          # Tailwind + daisyUI
│   ├── generated/prisma/    # Prisma Client(自動產生,不納入版控)
│   ├── interfaces/          # Member、JwtPayload、ApiResponse 介面
│   ├── middleware/jwt.ts    # JWT 解析與認證中介軟體
│   ├── routes/              # 各單元路由
│   ├── schemas/auth.ts      # 登入驗證 Schema
│   ├── types/session.d.ts   # SessionData 型別擴展
│   ├── utils/               # PrismaClient 實體、分頁、Session 工具
│   └── validators/contact.ts# 聯絡人驗證 Schema
└── .env.example             # 環境變數範本
```
