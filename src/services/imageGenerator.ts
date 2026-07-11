// 本地 SVG 商品图生成器（文档 5.x）。
// 不盗用真实平台图片，运行时按品类生成 data:image/svg+xml URI。
// 同 productId 始终同图（确定性）。

import type { CategoryId, Product } from '../types';

// ============================================================================
// 工具：确定性 hash
// ============================================================================

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

// ============================================================================
// 调色板
// ============================================================================

const PALETTES: { bg: string; fg: string; accent: string; sub: string }[] = [
  { bg: '#fef3f2', fg: '#ef4444', accent: '#f97316', sub: '#fbbf24' },
  { bg: '#ecfeff', fg: '#06b6d4', accent: '#0ea5e9', sub: '#6366f1' },
  { bg: '#f0fdf4', fg: '#22c55e', accent: '#10b981', sub: '#84cc16' },
  { bg: '#faf5ff', fg: '#a855f7', accent: '#ec4899', sub: '#f43f5e' },
  { bg: '#fffbeb', fg: '#f59e0b', accent: '#f97316', sub: '#eab308' },
  { bg: '#f1f5f9', fg: '#475569', accent: '#64748b', sub: '#94a3b8' },
  { bg: '#fef2f2', fg: '#dc2626', accent: '#ea580c', sub: '#facc15' },
  { bg: '#eff6ff', fg: '#2563eb', accent: '#3b82f6', sub: '#60a5fa' },
  { bg: '#fdf4ff', fg: '#c026d3', accent: '#d946ef', sub: '#e879f9' },
  { bg: '#ecfdf5', fg: '#059669', accent: '#10b981', sub: '#34d399' },
  { bg: '#fff7ed', fg: '#ea580c', accent: '#fb923c', sub: '#fdba74' },
  { bg: '#f5f3ff', fg: '#7c3aed', accent: '#8b5cf6', sub: '#a78bfa' },
];

// ============================================================================
// 通用 SVG 框架
// ============================================================================

function svgWrap(content: string, bg: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>${content}</svg>`;
}

// 把品牌首字作为水印
function brandWatermark(brand: string | undefined, accent: string): string {
  if (!brand) return '';
  const ch = brand.charAt(0);
  return `<text x="20" y="50" font-size="14" fill="${accent}" opacity="0.5" font-family="sans-serif">${ch}</text>`;
}

// 促销角标
function promoTag(tags: string[], accent: string): string {
  if (tags.length === 0) return '';
  const tag = tags[0];
  return `<g transform="translate(280, 20)">
    <rect width="100" height="22" rx="11" fill="${accent}"/>
    <text x="50" y="15" font-size="11" fill="#fff" text-anchor="middle" font-family="sans-serif">${tag}</text>
  </g>`;
}

// ============================================================================
// 各品类 SVG 模板
// ============================================================================

// 手机：圆角矩形 + 摄像头模组 + 屏幕渐变
function tplPhone(palette: typeof PALETTES[0]): string {
  return `
    <rect x="130" y="80" width="140" height="240" rx="22" fill="${palette.fg}" />
    <rect x="140" y="90" width="120" height="220" rx="14" fill="#fff" opacity="0.95"/>
    <rect x="140" y="90" width="120" height="220" rx="14" fill="url(#screen)" opacity="0.4"/>
    <defs>
      <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${palette.accent}"/>
        <stop offset="1" stop-color="${palette.sub}"/>
      </linearGradient>
    </defs>
    <circle cx="225" cy="105" r="6" fill="${palette.fg}"/>
    <rect x="148" y="125" width="40" height="40" rx="8" fill="${palette.accent}" opacity="0.8"/>
    <rect x="195" y="125" width="55" height="55" rx="8" fill="${palette.sub}" opacity="0.6"/>
    <rect x="148" y="190" width="100" height="100" rx="8" fill="${palette.fg}" opacity="0.15"/>
  `;
}

// 笔记本/电脑：屏幕 + 键盘
function tplLaptop(palette: typeof PALETTES[0]): string {
  return `
    <rect x="80" y="100" width="240" height="150" rx="10" fill="${palette.fg}"/>
    <rect x="90" y="110" width="220" height="130" rx="6" fill="#fff" opacity="0.95"/>
    <rect x="100" y="120" width="200" height="60" rx="4" fill="${palette.accent}" opacity="0.5"/>
    <rect x="100" y="190" width="120" height="40" rx="4" fill="${palette.sub}" opacity="0.4"/>
    <rect x="60" y="250" width="280" height="14" rx="7" fill="${palette.fg}" opacity="0.7"/>
    <rect x="180" y="250" width="40" height="14" rx="7" fill="#fff" opacity="0.6"/>
  `;
}

// 耳机：圆形 + 头梁
function tplHeadphone(palette: typeof PALETTES[0]): string {
  return `
    <path d="M 130 180 Q 200 90 270 180" stroke="${palette.fg}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <rect x="118" y="170" width="32" height="60" rx="14" fill="${palette.fg}"/>
    <rect x="250" y="170" width="32" height="60" rx="14" fill="${palette.fg}"/>
    <circle cx="134" cy="200" r="10" fill="${palette.accent}"/>
    <circle cx="266" cy="200" r="10" fill="${palette.sub}"/>
  `;
}

// 外卖杯：杯子 + 吸管 + 盖子
function tplCup(palette: typeof PALETTES[0]): string {
  return `
    <path d="M 150 140 L 250 140 L 240 320 Q 240 340 220 340 L 180 340 Q 160 340 160 320 Z" fill="${palette.fg}"/>
    <rect x="155" y="135" width="90" height="20" rx="4" fill="${palette.accent}"/>
    <rect x="220" y="100" width="8" height="50" fill="${palette.sub}"/>
    <rect x="160" y="180" width="80" height="40" fill="#fff" opacity="0.3"/>
    <text x="200" y="250" font-size="20" fill="#fff" text-anchor="middle" font-family="sans-serif" opacity="0.8">☕</text>
  `;
}

// 餐盒：方盒 + 盖子
function tplBox(palette: typeof PALETTES[0]): string {
  return `
    <rect x="120" y="160" width="160" height="140" rx="8" fill="${palette.fg}"/>
    <rect x="115" y="150" width="170" height="20" rx="4" fill="${palette.accent}"/>
    <rect x="130" y="180" width="60" height="50" rx="4" fill="${palette.sub}" opacity="0.6"/>
    <rect x="210" y="180" width="60" height="50" rx="4" fill="#fff" opacity="0.3"/>
    <rect x="130" y="240" width="140" height="40" rx="4" fill="#fff" opacity="0.2"/>
  `;
}

// 服饰：T恤轮廓
function tplShirt(palette: typeof PALETTES[0]): string {
  return `
    <path d="M 140 130 L 170 110 L 230 110 L 260 130 L 290 160 L 270 190 L 260 170 L 260 290 L 140 290 L 140 170 L 130 190 L 110 160 Z" fill="${palette.fg}"/>
    <path d="M 170 110 Q 200 130 230 110" stroke="${palette.accent}" stroke-width="6" fill="none"/>
    <rect x="180" y="180" width="40" height="60" fill="${palette.sub}" opacity="0.4"/>
  `;
}

// 鞋：侧面轮廓
function tplShoe(palette: typeof PALETTES[0]): string {
  return `
    <path d="M 90 250 Q 100 220 140 220 L 240 220 Q 280 220 310 240 L 320 260 Q 320 280 300 280 L 100 280 Q 80 280 90 250 Z" fill="${palette.fg}"/>
    <path d="M 140 220 L 150 200 L 200 200 L 210 220" stroke="${palette.accent}" stroke-width="6" fill="none"/>
    <circle cx="120" cy="265" r="4" fill="#fff"/>
    <circle cx="180" cy="265" r="4" fill="#fff"/>
    <circle cx="240" cy="265" r="4" fill="#fff"/>
    <circle cx="280" cy="265" r="4" fill="#fff"/>
  `;
}

// 包：圆角矩形 + 提手
function tplBag(palette: typeof PALETTES[0]): string {
  return `
    <path d="M 150 200 Q 150 150 200 150 Q 250 150 250 200" stroke="${palette.accent}" stroke-width="8" fill="none"/>
    <rect x="130" y="190" width="140" height="120" rx="14" fill="${palette.fg}"/>
    <rect x="140" y="220" width="120" height="60" rx="6" fill="${palette.sub}" opacity="0.5"/>
    <circle cx="200" cy="250" r="8" fill="${palette.accent}"/>
  `;
}

// 卡片徽章：会员卡/服务卡
function tplCard(palette: typeof PALETTES[0]): string {
  return `
    <rect x="100" y="140" width="200" height="120" rx="14" fill="${palette.fg}"/>
    <rect x="115" y="155" width="170" height="40" rx="6" fill="${palette.accent}" opacity="0.4"/>
    <rect x="115" y="205" width="100" height="12" rx="3" fill="#fff" opacity="0.6"/>
    <rect x="115" y="225" width="60" height="12" rx="3" fill="#fff" opacity="0.4"/>
    <circle cx="270" cy="220" r="14" fill="${palette.sub}"/>
    <text x="270" y="225" font-size="14" fill="#fff" text-anchor="middle" font-family="sans-serif">VIP</text>
  `;
}

// 瓶罐：食品饮料
function tplBottle(palette: typeof PALETTES[0]): string {
  return `
    <rect x="170" y="100" width="60" height="30" rx="4" fill="${palette.accent}"/>
    <path d="M 160 130 L 240 130 L 250 160 L 250 310 Q 250 330 230 330 L 170 330 Q 150 330 150 310 L 150 160 Z" fill="${palette.fg}"/>
    <rect x="160" y="180" width="80" height="80" fill="#fff" opacity="0.3"/>
    <text x="200" y="230" font-size="16" fill="#fff" text-anchor="middle" font-family="sans-serif">🥤</text>
  `;
}

// 运动球类
function tplBall(palette: typeof PALETTES[0]): string {
  return `
    <circle cx="200" cy="200" r="90" fill="${palette.fg}"/>
    <path d="M 200 110 L 200 290" stroke="#fff" stroke-width="3" opacity="0.6"/>
    <path d="M 110 200 L 290 200" stroke="#fff" stroke-width="3" opacity="0.6"/>
    <path d="M 140 130 Q 200 200 140 270" stroke="${palette.accent}" stroke-width="3" fill="none" opacity="0.8"/>
    <path d="M 260 130 Q 200 200 260 270" stroke="${palette.sub}" stroke-width="3" fill="none" opacity="0.8"/>
  `;
}

// 书本
function tplBook(palette: typeof PALETTES[0]): string {
  return `
    <rect x="120" y="120" width="160" height="200" rx="6" fill="${palette.fg}"/>
    <rect x="130" y="130" width="140" height="180" rx="4" fill="#fff" opacity="0.9"/>
    <rect x="140" y="140" width="100" height="20" fill="${palette.accent}" opacity="0.7"/>
    <rect x="140" y="170" width="120" height="8" fill="${palette.sub}" opacity="0.5"/>
    <rect x="140" y="185" width="120" height="8" fill="${palette.sub}" opacity="0.5"/>
    <rect x="140" y="200" width="80" height="8" fill="${palette.sub}" opacity="0.5"/>
  `;
}

// 宠物用品
function tplPet(palette: typeof PALETTES[0]): string {
  return `
    <circle cx="200" cy="200" r="80" fill="${palette.fg}"/>
    <circle cx="170" cy="180" r="8" fill="#fff"/>
    <circle cx="230" cy="180" r="8" fill="#fff"/>
    <path d="M 180 220 Q 200 240 220 220" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M 150 130 L 165 150 L 145 155 Z" fill="${palette.accent}"/>
    <path d="M 250 130 L 235 150 L 255 155 Z" fill="${palette.accent}"/>
  `;
}

// 母婴玩具：积木
function tplToy(palette: typeof PALETTES[0]): string {
  return `
    <rect x="120" y="220" width="60" height="60" rx="6" fill="${palette.fg}"/>
    <rect x="190" y="220" width="60" height="60" rx="6" fill="${palette.accent}"/>
    <rect x="155" y="160" width="60" height="60" rx="6" fill="${palette.sub}"/>
    <text x="150" y="240" font-size="24" fill="#fff" text-anchor="middle" font-family="sans-serif" opacity="0.4">A</text>
    <text x="220" y="240" font-size="24" fill="#fff" text-anchor="middle" font-family="sans-serif" opacity="0.4">B</text>
    <text x="185" y="200" font-size="24" fill="#fff" text-anchor="middle" font-family="sans-serif" opacity="0.4">C</text>
  `;
}

// 健身/本地生活：哑铃
function tplDumbbell(palette: typeof PALETTES[0]): string {
  return `
    <rect x="100" y="190" width="40" height="60" rx="6" fill="${palette.fg}"/>
    <rect x="260" y="190" width="40" height="60" rx="6" fill="${palette.fg}"/>
    <rect x="140" y="210" width="120" height="20" rx="4" fill="${palette.accent}"/>
    <circle cx="120" cy="160" r="14" fill="${palette.sub}" opacity="0.6"/>
    <text x="200" y="290" font-size="14" fill="${palette.fg}" text-anchor="middle" font-family="sans-serif" opacity="0.6">FITNESS</text>
  `;
}

// 旅行票券
function tplTicket(palette: typeof PALETTES[0]): string {
  return `
    <rect x="90" y="140" width="220" height="120" rx="12" fill="${palette.fg}"/>
    <rect x="100" y="150" width="80" height="20" rx="4" fill="${palette.accent}" opacity="0.7"/>
    <rect x="100" y="180" width="160" height="8" rx="3" fill="#fff" opacity="0.5"/>
    <rect x="100" y="195" width="120" height="8" rx="3" fill="#fff" opacity="0.4"/>
    <circle cx="280" cy="220" r="20" fill="${palette.sub}"/>
    <text x="280" y="225" font-size="14" fill="#fff" text-anchor="middle" font-family="sans-serif">✈</text>
  `;
}

// 桌搭手办
function tplFigure(palette: typeof PALETTES[0]): string {
  return `
    <rect x="160" y="120" width="80" height="60" rx="10" fill="${palette.fg}"/>
    <rect x="170" y="190" width="60" height="100" rx="6" fill="${palette.accent}"/>
    <circle cx="200" cy="150" r="20" fill="${palette.sub}"/>
    <circle cx="190" cy="148" r="3" fill="#fff"/>
    <circle cx="210" cy="148" r="3" fill="#fff"/>
    <rect x="140" y="290" width="120" height="14" rx="3" fill="${palette.fg}" opacity="0.5"/>
  `;
}

// 家电
function tplAppliance(palette: typeof PALETTES[0]): string {
  return `
    <rect x="120" y="120" width="160" height="180" rx="20" fill="${palette.fg}"/>
    <circle cx="200" cy="200" r="60" fill="#fff" opacity="0.9"/>
    <circle cx="200" cy="200" r="40" fill="${palette.accent}" opacity="0.6"/>
    <circle cx="200" cy="200" r="20" fill="${palette.sub}"/>
    <rect x="140" y="280" width="120" height="10" rx="3" fill="#fff" opacity="0.4"/>
  `;
}

// 文具
function tplStationery(palette: typeof PALETTES[0]): string {
  return `
    <rect x="120" y="180" width="160" height="100" rx="8" fill="${palette.fg}"/>
    <rect x="130" y="190" width="60" height="14" fill="${palette.accent}"/>
    <rect x="130" y="210" width="80" height="14" fill="${palette.sub}" opacity="0.7"/>
    <rect x="200" y="140" width="14" height="120" rx="3" fill="${palette.fg}" transform="rotate(30 207 200)"/>
    <circle cx="207" cy="155" r="6" fill="${palette.accent}"/>
  `;
}

// ============================================================================
// 品类 → 模板映射
// ============================================================================

type TemplateFn = (p: typeof PALETTES[0]) => string;

const CATEGORY_TEMPLATES: Record<CategoryId, TemplateFn[]> = {
  takeout: [tplCup, tplBox, tplBottle],
  'phone-digital': [tplPhone, tplHeadphone, tplCard],
  'computer-office': [tplLaptop, tplStationery, tplBook],
  'home-appliance': [tplAppliance, tplBox, tplCard],
  fashion: [tplShirt, tplShoe, tplBag],
  'beauty-care': [tplBottle, tplCard, tplBox],
  'food-drink': [tplBottle, tplBox, tplCup],
  'sports-outdoor': [tplBall, tplDumbbell, tplShoe],
  'books-stationery': [tplBook, tplStationery, tplCard],
  'pet-life': [tplPet, tplBox, tplBottle],
  'mom-baby-toy': [tplToy, tplBook, tplBall],
  'local-service': [tplDumbbell, tplCard, tplTicket],
  membership: [tplCard, tplTicket, tplFigure],
  'travel-entertainment': [tplTicket, tplCard,tplFigure],
  'desk-toy': [tplFigure, tplStationery, tplCard],
};

// ============================================================================
// 主入口
// ============================================================================

export function generateProductImage(product: Product): string {
  const seed = hashString(product.id);
  const palette = pick(PALETTES, seed);
  const templates = CATEGORY_TEMPLATES[product.categoryId] ?? [tplBox];
  const tpl = pick(templates, seed >>> 4);
  const content = tpl(palette) + brandWatermark(product.brand, palette.accent) + promoTag(product.promotionTags, palette.accent);
  const svg = svgWrap(content, palette.bg);
  return svgToDataUri(svg);
}

export function generateImageById(productId: string, categoryId: CategoryId, brand?: string, tags: string[] = []): string {
  const seed = hashString(productId);
  const palette = pick(PALETTES, seed);
  const templates = CATEGORY_TEMPLATES[categoryId] ?? [tplBox];
  const tpl = pick(templates, seed >>> 4);
  const content = tpl(palette) + brandWatermark(brand, palette.accent) + promoTag(tags, palette.accent);
  const svg = svgWrap(content, palette.bg);
  return svgToDataUri(svg);
}

// 把 SVG 字符串编码为 data URI。
function svgToDataUri(svg: string): string {
  // 用 encodeURIComponent 保证中文与特殊字符安全。
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// 解析 image 字段（支持 'gen:categoryId:productId' 形式）。
export function resolveProductImage(image: string, product: Product): string {
  if (image.startsWith('gen:')) {
    return generateProductImage(product);
  }
  if (image.startsWith('data:') || image.startsWith('http')) {
    return image;
  }
  return generateProductImage(product);
}

// 暴露给测试用的统计：每个品类模板数 >= 3。
export function getCategoryTemplateCount(categoryId: CategoryId): number {
  return CATEGORY_TEMPLATES[categoryId]?.length ?? 0;
}
