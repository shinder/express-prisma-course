// src/utils/session-utils.ts
import type { Request } from "express";

// 將 req.session.save 包裝成 Promise,方便用 await
export const saveSessionAsync = (req: Request): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
};

// 寫入資料後,等待寫入儲存層完成
export const setSessionDataAsync = async (
  req: Request,
  data: Record<string, unknown>,
): Promise<void> => {
  Object.assign(req.session, data);
  await saveSessionAsync(req);
};

// 清除特定欄位後等待儲存
export const clearSessionFieldsAsync = async (
  req: Request,
  keys: string[],
): Promise<void> => {
  for (const key of keys) {
    delete (req.session as unknown as Record<string, unknown>)[key];
  }
  await saveSessionAsync(req);
};
