import { describe, expect, it } from 'vitest';
import {
  estimateCaloriesAvoided,
  estimateItemSavings,
  estimateOrderCaloriesAvoided,
} from './calorieService';
import type { Product } from '../types';

// estimateCaloriesAvoided 只读 categoryId（specs 仅满足 Pick 类型，函数内不读取）。
const takeout: Pick<Product, 'categoryId' | 'specs'> = { categoryId: 'takeout', specs: [] };
const foodDrink: Pick<Product, 'categoryId' | 'specs'> = { categoryId: 'food-drink', specs: [] };
const phone: Pick<Product, 'categoryId' | 'specs'> = { categoryId: 'phone-digital', specs: [] };

describe('calorieService — estimateCaloriesAvoided', () => {
  it('非食品类返回 0', () => {
    expect(estimateCaloriesAvoided(phone, { color: 'black' })).toBe(0);
  });

  it('takeout 最甜+大杯（seven+large）= 基线 0', () => {
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'seven', size: 'large' })).toBe(0);
  });

  it('takeout 不另外加糖 = 90', () => {
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'no', size: 'large' })).toBe(90);
  });

  it('takeout 三分糖 = 60', () => {
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'three', size: 'large' })).toBe(60);
  });

  it('takeout 五分糖 = 30', () => {
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'five', size: 'large' })).toBe(30);
  });

  it('takeout 中杯节省 50，与甜度叠加', () => {
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'seven', size: 'medium' })).toBe(50);
    expect(estimateCaloriesAvoided(takeout, { sweetness: 'no', size: 'medium' })).toBe(140);
  });

  it('takeout 未选规格 = 0（按基线）', () => {
    expect(estimateCaloriesAvoided(takeout, {})).toBe(0);
  });

  it('food-drink size 独立查表：large=0 / medium=80 / small=160', () => {
    expect(estimateCaloriesAvoided(foodDrink, { size: 'large' })).toBe(0);
    expect(estimateCaloriesAvoided(foodDrink, { size: 'medium' })).toBe(80);
    expect(estimateCaloriesAvoided(foodDrink, { size: 'small' })).toBe(160);
  });
});

describe('calorieService — estimateOrderCaloriesAvoided', () => {
  it('按 quantity 累加，非食品行贡献 0', () => {
    type Line = {
      product: Pick<Product, 'categoryId' | 'specs'>;
      quantity: number;
      selectedSpecs: Record<string, string>;
    };
    const lines: Line[] = [
      { product: takeout, quantity: 2, selectedSpecs: { sweetness: 'no', size: 'large' } }, // 90*2
      { product: foodDrink, quantity: 1, selectedSpecs: { size: 'small' } }, // 160
      { product: phone, quantity: 3, selectedSpecs: { color: 'black' } }, // 0
    ];
    expect(estimateOrderCaloriesAvoided(lines)).toBe(340);
  });
});

describe('calorieService — estimateItemSavings', () => {
  it('无 originalPrice 返回 0', () => {
    expect(estimateItemSavings({ price: 10 })).toBe(0);
  });

  it('原价高于现价返回差额', () => {
    expect(estimateItemSavings({ price: 18, originalPrice: 25 })).toBe(7);
  });

  it('现价不低于原价返回 0（Math.max 兜底）', () => {
    expect(estimateItemSavings({ price: 30, originalPrice: 25 })).toBe(0);
  });
});
