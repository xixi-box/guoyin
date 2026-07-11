import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS, clearAllBusinessData, loadJSON, removeKey, saveJSON } from './storageService';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe('storageService', () => {
  it('saveJSON / loadJSON 往返一致', () => {
    saveJSON('TEST_KEY', { a: 1, b: [2, 3] });
    expect(loadJSON('TEST_KEY', null)).toEqual({ a: 1, b: [2, 3] });
  });

  it('loadJSON 在不存在时返回 fallback', () => {
    expect(loadJSON('MISSING', { default: true })).toEqual({ default: true });
  });

  it('loadJSON 在解析失败时返回 fallback', () => {
    window.localStorage.setItem('BROKEN', '{not json');
    expect(loadJSON('BROKEN', { safe: true })).toEqual({ safe: true });
  });

  it('removeKey 删除指定键', () => {
    saveJSON('TEST_KEY', { x: 1 });
    removeKey('TEST_KEY');
    expect(loadJSON('TEST_KEY', null)).toBeNull();
  });

  it('使用约定的 storage key', () => {
    expect(STORAGE_KEYS.cart).toBe('GUOYIN_V2_CART');
    expect(STORAGE_KEYS.orders).toBe('GUOYIN_V2_ORDERS');
    expect(STORAGE_KEYS.settings).toBe('GUOYIN_V2_SETTINGS');
  });

  it('clearAllBusinessData 清空三类业务键', () => {
    saveJSON(STORAGE_KEYS.cart, [{ a: 1 }]);
    saveJSON(STORAGE_KEYS.orders, [{ b: 2 }]);
    saveJSON(STORAGE_KEYS.settings, { mode: 'mock' });
    clearAllBusinessData();
    expect(loadJSON(STORAGE_KEYS.cart, null)).toBeNull();
    expect(loadJSON(STORAGE_KEYS.orders, null)).toBeNull();
    expect(loadJSON(STORAGE_KEYS.settings, null)).toBeNull();
  });
});
