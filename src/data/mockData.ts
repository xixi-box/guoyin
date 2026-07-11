// V2 数据层统一出口。
// 重新导出分模块的数据与查询函数，保持 V1 调用方兼容。
// gradientMap 仍保留，供 SimulatedMapCard 与店铺头图渐变使用。

export { categories, getCategory, CATEGORY_MAP } from './categories';
export { stores, getStore, getStoresByCategory } from './stores';
export { promotions, homepageCoupons, PROMOTION_TAG_POOL, SERVICE_POOL } from './promotions';
export {
  generatedProducts,
  productMap,
  getProduct,
  getProductsByStore,
  getProductsByCategory,
  getFeaturedProducts,
  searchProducts,
  getRelatedProducts,
  getTotalProductCount,
  getCategoryCount,
  getStoreCount,
} from './productGenerator';
export {
  SIMULATED_ADDRESSES,
  DEFAULT_ADDRESS,
  RIDER_NAMES,
  EXPRESS_NODES,
  CITY_LABEL,
  REVIEW_TEMPLATES,
  REVIEW_USER_NAMES,
} from './logistics';

import type { CategoryId } from '../types';

// 渐变图卡映射，用于 SimulatedMapCard 背景、店铺头图、促销 Banner 等占位场景。
export const gradientMap: Record<string, string> = {
  'grad-sunset': 'linear-gradient(135deg, #ff9966 0%, #ff5e62 100%)',
  'grad-mint': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'grad-night': 'linear-gradient(135deg, #4facfe 0%, #6a82fb 100%)',
  'grad-tech': 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
  'grad-warm': 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'grad-cool': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'grad-purple': 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'grad-ocean': 'linear-gradient(135deg, #2af598 0%, #009efd 100%)',
  'grad-rose': 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
  'grad-forest': 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
  'grad-coral': 'linear-gradient(135deg, #ff6a88 0%, #ff99ac 100%)',
  'grad-sky': 'linear-gradient(135deg, #74ebd5 0%, #9face6 100%)',
};

// 默认渐变（按 categoryId 分配），用于店铺头图等场景。
const CATEGORY_DEFAULT_GRADIENT: Record<CategoryId, string> = {
  takeout: 'grad-sunset',
  'phone-digital': 'grad-tech',
  'computer-office': 'grad-night',
  'home-appliance': 'grad-warm',
  fashion: 'grad-rose',
  'beauty-care': 'grad-coral',
  'food-drink': 'grad-mint',
  'sports-outdoor': 'grad-forest',
  'books-stationery': 'grad-cool',
  'pet-life': 'grad-warm',
  'mom-baby-toy': 'grad-purple',
  'local-service': 'grad-ocean',
  membership: 'grad-purple',
  'travel-entertainment': 'grad-sky',
  'desk-toy': 'grad-night',
};

export function resolveGradient(key: string | undefined, fallbackCategoryId?: CategoryId): string {
  if (key && gradientMap[key]) return gradientMap[key];
  if (fallbackCategoryId && CATEGORY_DEFAULT_GRADIENT[fallbackCategoryId]) {
    return gradientMap[CATEGORY_DEFAULT_GRADIENT[fallbackCategoryId]];
  }
  return gradientMap['grad-sunset'];
}

// 为店铺头图分配渐变（按 categoryId 一致，确保同店同图）。
export function storeCoverGradient(storeId: string, _categoryId: CategoryId): string {
  // 简单哈希到 12 个渐变之一，保证确定性。
  let h = 0;
  for (let i = 0; i < storeId.length; i++) h = (h * 31 + storeId.charCodeAt(i)) >>> 0;
  const keys = Object.keys(gradientMap);
  const picked = keys[h % keys.length];
  return gradientMap[picked];
}
