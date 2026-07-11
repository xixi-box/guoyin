// 卡路里估算服务（沉浸式子系统）。
// 仅对 takeout / food-drink 品类估算「减少摄入」的千卡数。
// 基线 = 该商品可选范围内的「最放纵」选择（最甜 + 最大杯），
// 用户每选一档更克制的选项，就累计对应节省的千卡。
//
// 关键设计：
// 1. 基线是「可选最大项」而非虚构的「全糖」——选项里最大就是 seven，
//    以它为 0，避免「选了最甜却显示省了」的不自洽。
// 2. size 维度的卡路里节省用独立 kcal 查表，与 spec.priceDelta（元）解耦。

import type { Product } from '../types';

// sweetness 选项 id → 相对最甜项（seven）节省的千卡
const SWEETNESS_SAVINGS: Record<string, number> = {
  no: 90, // 不另外加糖
  three: 60, // 三分糖
  five: 30, // 五分糖
  seven: 0, // 七分糖（基线，最甜可选）
};

// takeout 杯型节省（相对最大杯 large）：large=0, medium=50
const TAKEOUT_SIZE_SAVINGS: Record<string, number> = {
  large: 0,
  medium: 50,
};

// food-drink 规格节省（相对最大份 large）
const FOODDRINK_SIZE_SAVINGS: Record<string, number> = {
  large: 0,
  medium: 80,
  small: 160,
};

/**
 * 估算单件商品因规格选择「减少摄入」的千卡数。
 * 非食品类（非 takeout / 非 food-drink 品类）返回 0。
 * 未选规格时按基线（最放纵）算，返回 0。
 */
export function estimateCaloriesAvoided(
  product: Pick<Product, 'categoryId' | 'specs'>,
  selectedSpecs: Record<string, string>,
): number {
  const { categoryId } = product;
  const isTakeout = categoryId === 'takeout';
  const isFoodDrink = categoryId === 'food-drink';
  if (!isTakeout && !isFoodDrink) return 0;

  let saved = 0;

  if (isTakeout) {
    const sweetnessValue = selectedSpecs['sweetness'];
    if (sweetnessValue && SWEETNESS_SAVINGS[sweetnessValue] !== undefined) {
      saved += SWEETNESS_SAVINGS[sweetnessValue];
    }
    const sizeValue = selectedSpecs['size'];
    if (sizeValue && TAKEOUT_SIZE_SAVINGS[sizeValue] !== undefined) {
      saved += TAKEOUT_SIZE_SAVINGS[sizeValue];
    }
    return saved;
  }

  // food-drink：只有 size 规格
  const sizeValue = selectedSpecs['size'];
  if (sizeValue && FOODDRINK_SIZE_SAVINGS[sizeValue] !== undefined) {
    saved += FOODDRINK_SIZE_SAVINGS[sizeValue];
  }
  return saved;
}

/**
 * 估算一笔订单（多个商品行）的总减少摄入千卡。
 * 每行按 quantity 倍数累加。
 */
export function estimateOrderCaloriesAvoided(
  lines: Array<{ product: Pick<Product, 'categoryId' | 'specs'>; quantity: number; selectedSpecs: Record<string, string> }>,
): number {
  return lines.reduce((sum, line) => {
    const perUnit = estimateCaloriesAvoided(line.product, line.selectedSpecs);
    return sum + perUnit * line.quantity;
  }, 0);
}

/**
 * 估算单件商品的「商品折扣省钱」（原价 - 现价）。
 * 不含优惠券抵扣（coupon 另算）。无 originalPrice 时返回 0。
 */
export function estimateItemSavings(product: Pick<Product, 'price' | 'originalPrice'>): number {
  if (!product.originalPrice) return 0;
  return Math.max(0, product.originalPrice - product.price);
}
