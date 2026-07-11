// localStorage 封装。开发文档第 13 章。
// 所有持久化数据都通过这里读写，统一 JSON 序列化与异常处理。

// V2 加版本前缀，避免 V1 残留数据冲突（开发文档 Step 6）。
export const STORAGE_KEYS = {
  cart: 'GUOYIN_V2_CART',
  orders: 'GUOYIN_V2_ORDERS',
  settings: 'GUOYIN_V2_SETTINGS',
  stats: 'GUOYIN_V2_STATS',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  return safeParse(window.localStorage.getItem(key), fallback);
}

export function saveJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 写入失败（如配额超出）时静默降级，保证主流程不中断。
  }
}

export function removeKey(key: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(key);
}

// 清空购物车、订单、设置三类业务数据，但保留自定义 API Key 以外的内容。
export function clearAllBusinessData(): void {
  Object.values(STORAGE_KEYS).forEach(removeKey);
}

// 统计数据（省钱 / 减热量 / 订单数）的读写便捷函数。
// 旧用户无该 key 时返回零值兜底，避免 NaN/undefined。
export interface StatsData {
  totalSaved: number;
  totalCaloriesAvoided: number;
  orderCount: number;
}

export const EMPTY_STATS: StatsData = {
  totalSaved: 0,
  totalCaloriesAvoided: 0,
  orderCount: 0,
};

export function loadStats(): StatsData {
  return loadJSON<StatsData>(STORAGE_KEYS.stats, EMPTY_STATS);
}

export function saveStats(stats: StatsData): void {
  saveJSON(STORAGE_KEYS.stats, stats);
}
