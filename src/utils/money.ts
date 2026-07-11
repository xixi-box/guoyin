// 金额格式化工具。统一使用人民币，保留两位小数。
export function formatPrice(value: number): string {
  return `¥${value.toFixed(2)}`;
}

// 计算购物车 / 订单总额。
export function sumTotal(items: { unitPrice: number; quantity: number }[]): number {
  return items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}
