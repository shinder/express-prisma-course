// src/interfaces/api.ts
// 統一的 API 回應格式
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
