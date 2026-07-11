import { beforeEach, describe, expect, it, vi } from 'vitest';
import { categories } from './categories';
import {
  __resetCacheForTests,
  generatedProducts,
  getCategoryCount,
  getProduct,
  getProductsByCategory,
  getStoreCount,
  getTotalProductCount,
} from './productGenerator';

beforeEach(() => {
  // 确保每个用例从干净缓存开始（不影响已 import 的 generatedProducts 引用）。
  __resetCacheForTests();
});

describe('productGenerator', () => {
  it('商品总数 ≥ 1500', () => {
    expect(getTotalProductCount()).toBeGreaterThanOrEqual(1500);
  });

  it('每个品类都有商品且数量在合理区间', () => {
    for (const cat of categories) {
      const list = getProductsByCategory(cat.id);
      expect(list.length, `品类 ${cat.id} 数量`).toBeGreaterThanOrEqual(60);
      expect(list.length, `品类 ${cat.id} 数量`).toBeLessThanOrEqual(300);
    }
  });

  it('getCategoryCount 返回 15', () => {
    expect(getCategoryCount()).toBe(15);
  });

  it('getStoreCount > 0', () => {
    expect(getStoreCount()).toBeGreaterThan(0);
  });

  it('所有商品 id 唯一', () => {
    const ids = generatedProducts.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('标志性手机商品存在且规格齐全', () => {
    const phone = getProduct('phone_qingtian_18_pro_max');
    expect(phone).toBeDefined();
    expect(phone!.specs.length).toBe(3);
    const specIds = phone!.specs.map((s) => s.id);
    expect(specIds).toEqual(expect.arrayContaining(['color', 'storage', 'service']));
    const storage = phone!.specs.find((s) => s.id === 'storage')!;
    expect(storage.values.some((v) => v.id === '16_512' && v.priceDelta === 800)).toBe(true);
    expect(storage.values.some((v) => v.id === '16_1t' && v.priceDelta === 1600)).toBe(true);
  });

  it('标志性奶茶商品存在且规格齐全', () => {
    const tea = getProduct('milk_tea_taro_bobo');
    expect(tea).toBeDefined();
    expect(tea!.specs.length).toBe(3);
    const specIds = tea!.specs.map((s) => s.id);
    expect(specIds).toEqual(expect.arrayContaining(['sweetness', 'ice', 'size']));
    const size = tea!.specs.find((s) => s.id === 'size')!;
    expect(size.values.some((v) => v.id === 'large' && v.priceDelta === 3)).toBe(true);
  });

  it('重新生成结果确定性一致', async () => {
    const idsBefore = generatedProducts.slice(0, 50).map((p) => p.id);
    __resetCacheForTests();
    vi.resetModules();
    const mod = await import('./productGenerator');
    const idsAfter = mod.generatedProducts.slice(0, 50).map((p) => p.id);
    expect(idsAfter).toEqual(idsBefore);
  });

  it('商品 schema 完整', () => {
    const samples = [getProduct('phone_qingtian_18_pro_max')!, getProduct('milk_tea_taro_bobo')!]
      .concat(getProductsByCategory('fashion').slice(0, 8))
      .concat(getProductsByCategory('membership').slice(0, 10));
    for (const p of samples) {
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.subtitle.length).toBeGreaterThan(0);
      expect(p.price).toBeGreaterThan(0);
      expect(Array.isArray(p.specs)).toBe(true);
      expect(Array.isArray(p.services)).toBe(true);
      expect(p.rating).toBeGreaterThan(0);
      expect(p.reviewCount).toBeGreaterThan(0);
    }
  });
});
