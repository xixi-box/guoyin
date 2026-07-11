import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Stats } from '../types';
import { EMPTY_STATS, loadStats, saveStats } from '../services/storageService';

// 沉浸式统计子系统：默默累计用户省下的金额与减少摄入的千卡。
// 在 orderStore.createOrder 单点触发（见 recordOrder），避免 replaceOrder 双计。
interface StatsContextValue {
  stats: Stats;
  recordOrder: (savings: number, caloriesAvoided: number) => void;
  resetStats: () => void;
}

const StatsContext = createContext<StatsContextValue | null>(null);

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<Stats>(() => loadStats());

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const recordOrder = useCallback((savings: number, caloriesAvoided: number) => {
    setStats((prev) => ({
      totalSaved: prev.totalSaved + Math.max(0, savings),
      totalCaloriesAvoided: prev.totalCaloriesAvoided + Math.max(0, caloriesAvoided),
      orderCount: prev.orderCount + 1,
    }));
  }, []);

  const resetStats = useCallback(() => setStats({ ...EMPTY_STATS }), []);

  const value = useMemo<StatsContextValue>(
    () => ({ stats, recordOrder, resetStats }),
    [stats, recordOrder, resetStats],
  );

  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
}

export function useStats(): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error('useStats 必须在 StatsProvider 内使用');
  return ctx;
}
