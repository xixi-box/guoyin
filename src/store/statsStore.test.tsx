import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { StatsProvider, useStats } from './statsStore';
import { STORAGE_KEYS } from '../services/storageService';

function wrapper({ children }: { children: ReactNode }) {
  return <StatsProvider>{children}</StatsProvider>;
}

// statsStore 挂载时从 localStorage 读取，需每个用例前清空避免跨用例污染。
beforeEach(() => {
  window.localStorage.clear();
});

describe('statsStore — 初始与累加', () => {
  it('初始 stats 为零值', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    expect(result.current.stats).toEqual({
      totalSaved: 0,
      totalCaloriesAvoided: 0,
      orderCount: 0,
    });
  });

  it('recordOrder 累加省钱与热量，orderCount 自增', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    act(() => {
      result.current.recordOrder(12.5, 90);
    });
    expect(result.current.stats.totalSaved).toBe(12.5);
    expect(result.current.stats.totalCaloriesAvoided).toBe(90);
    expect(result.current.stats.orderCount).toBe(1);

    act(() => {
      result.current.recordOrder(8, 140);
    });
    expect(result.current.stats.totalSaved).toBe(20.5);
    expect(result.current.stats.totalCaloriesAvoided).toBe(230);
    expect(result.current.stats.orderCount).toBe(2);
  });

  it('caloriesAvoided=0 不更新 kcal，但 orderCount 仍自增（非食品订单）', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    act(() => {
      result.current.recordOrder(10, 0);
    });
    expect(result.current.stats.totalCaloriesAvoided).toBe(0);
    expect(result.current.stats.orderCount).toBe(1);
    expect(result.current.stats.totalSaved).toBe(10);
  });

  it('负值兜底为 0（Math.max）', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    act(() => {
      result.current.recordOrder(-5, -20);
    });
    expect(result.current.stats.totalSaved).toBe(0);
    expect(result.current.stats.totalCaloriesAvoided).toBe(0);
    expect(result.current.stats.orderCount).toBe(1);
  });
});

describe('statsStore — 持久化与重置', () => {
  it('recordOrder 后持久化到 localStorage', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    act(() => {
      result.current.recordOrder(15, 60);
    });
    const raw = window.localStorage.getItem(STORAGE_KEYS.stats);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!)).toEqual({
      totalSaved: 15,
      totalCaloriesAvoided: 60,
      orderCount: 1,
    });
  });

  it('resetStats 清零并持久化', () => {
    const { result } = renderHook(() => useStats(), { wrapper });
    act(() => {
      result.current.recordOrder(10, 30);
      result.current.resetStats();
    });
    expect(result.current.stats).toEqual({
      totalSaved: 0,
      totalCaloriesAvoided: 0,
      orderCount: 0,
    });
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.stats)!)).toEqual({
      totalSaved: 0,
      totalCaloriesAvoided: 0,
      orderCount: 0,
    });
  });
});
