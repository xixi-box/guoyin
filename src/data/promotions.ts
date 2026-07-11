import type { Coupon, Promotion } from '../types';

// 首页促销区块（文档 10.1）。
export const promotions: Promotion[] = [
  {
    id: 'promo-limit-time',
    title: '限时好价',
    subtitle: '今日精选，错过等明天',
    banner: 'grad-sunset',
    accent: '#ff6b6b',
    productIds: [],
  },
  {
    id: 'promo-new-user',
    title: '新人专区',
    subtitle: '首单立减，新人专享',
    banner: 'grad-mint',
    accent: '#22c55e',
    productIds: [],
  },
  {
    id: 'promo-late-night',
    title: '深夜想吃',
    subtitle: '22 点后夜宵专场',
    banner: 'grad-night',
    accent: '#6366f1',
    productIds: [],
  },
  {
    id: 'promo-digital',
    title: '数码焕新',
    subtitle: '以旧换新，12 期免息',
    banner: 'grad-tech',
    accent: '#0ea5e9',
    productIds: [],
  },
];

// 首页优惠券横条（文档 3.2）。
export const homepageCoupons: Coupon[] = [
  { id: 'hc-1', text: '满 30 减 8', description: '外卖可用', threshold: 30, discount: 8, scope: '外卖' },
  { id: 'hc-2', text: '数码券 1000-80', description: '数码专区', threshold: 1000, discount: 80, scope: '数码' },
  { id: 'hc-3', text: '本地生活 200-30', description: '本地生活', threshold: 200, discount: 30, scope: '本地生活' },
  { id: 'hc-4', text: '会员 88 折', description: '会员订阅', threshold: 0, discount: 0, scope: '会员' },
  { id: 'hc-5', text: '满 59 减 12', description: '全场可用', threshold: 59, discount: 12, scope: '全场' },
  { id: 'hc-6', text: '新人券 15 元', description: '首单专享', threshold: 0, discount: 15, scope: '全场' },
];

// 促销标签池（文档 4.8）。
export const PROMOTION_TAG_POOL: string[] = [
  '限时补贴',
  '今日好价',
  '新人专享',
  '店铺热卖',
  '满减可用',
  '券后更低',
  '第二件半价',
  '12期免息',
  '以旧换新',
  '会员折扣',
  '周末特惠',
  '深夜专区',
];

// 保障服务池（用于商品 services 字段）。
export const SERVICE_POOL: Record<string, string[]> = {
  takeout: ['30分钟达', '准时宝', '食安封签'],
  physical: ['7天无理由', '顺丰配送', '正品保障', '价保 7 天'],
  local_service: ['到店核销', '有效期 30 天', '免费改约一次'],
  membership: ['即时生效', '可退换', '联合会员'],
  travel: ['电子凭证', '免预约', '改期灵活'],
  digital_service: ['即时生效', '可退换', '账号安全'],
};
