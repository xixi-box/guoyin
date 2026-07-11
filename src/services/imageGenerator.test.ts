import { describe, expect, it } from 'vitest';
import { categories } from '../data/categories';
import { getProduct } from '../data/productGenerator';
import {
  generateImageById,
  generateProductImage,
  getCategoryTemplateCount,
  resolveProductImage,
} from './imageGenerator';

describe('imageGenerator', () => {
  it('每个品类至少 3 个模板', () => {
    for (const cat of categories) {
      expect(getCategoryTemplateCount(cat.id), `品类 ${cat.id}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('generateImageById 返回 data URI', () => {
    const uri = generateImageById('test-1', 'takeout');
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
  });

  it('generateImageById 对手机品类返回 data URI', () => {
    const uri = generateImageById('test-phone', 'phone-digital', '晴天', ['限时补贴']);
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
  });

  it('确定性：同输入两次结果相同', () => {
    const a = generateImageById('abc', 'phone-digital');
    const b = generateImageById('abc', 'phone-digital');
    expect(a).toBe(b);
  });

  it('generateProductImage 返回 data URI', () => {
    const tea = getProduct('milk_tea_taro_bobo')!;
    const uri = generateProductImage(tea);
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
  });

  it('resolveProductImage 解析 gen: 前缀为 data URI', () => {
    const tea = getProduct('milk_tea_taro_bobo')!;
    const uri = resolveProductImage('gen:takeout:milk_tea_taro_bobo', tea);
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
  });

  it('resolveProductImage 对已是 data URI 的输入直接返回', () => {
    const tea = getProduct('milk_tea_taro_bobo')!;
    const dataUri = 'data:image/svg+xml,%3Csvg%3E%3C/svg%3E';
    expect(resolveProductImage(dataUri, tea)).toBe(dataUri);
  });
});
