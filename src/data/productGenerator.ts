import type {
  Category,
  CategoryId,
  Product,
  ProductSpecOption,
  ProductType,
  Review,
  Store,
} from '../types';
import { categories } from './categories';
import { stores } from './stores';
import { PROMOTION_TAG_POOL, SERVICE_POOL } from './promotions';
import { REVIEW_TEMPLATES, REVIEW_USER_NAMES } from './logistics';

// ============================================================================
// 确定性 PRNG（mulberry32）
// ============================================================================

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ============================================================================
// 品类分布（文档 4.2）
// ============================================================================

const CATEGORY_QUOTAS: Record<CategoryId, number> = {
  takeout: 260,
  'phone-digital': 180,
  'computer-office': 160,
  'home-appliance': 160,
  fashion: 180,
  'beauty-care': 140,
  'food-drink': 140,
  'sports-outdoor': 130,
  'books-stationery': 110,
  'pet-life': 80,
  'mom-baby-toy': 80,
  'local-service': 160,
  membership: 80,
  'travel-entertainment': 80,
  'desk-toy': 100,
};

const SEED = 20260703; // 固定 seed，保证确定性

// ============================================================================
// 品牌词与品类名词库（文档 4.7）
// ============================================================================

const BRANDS = [
  '晴天', '星河', '山海', '云鲸', '森屿', '北岸', '洛川', '白塔',
  '临风', '银石', '暮光', '青柚', '暖岛', '鹿鸣', '谷雨', '澜庭',
  '松果', '沐野', '知夏', '拾光',
];

// 每品类的型号词库
const CATEGORY_TITLE_PARTS: Record<CategoryId, { suffix: string[]; subjects: string[] }> = {
  takeout: {
    suffix: ['奶茶', '果茶', '咖啡', '拿铁', '美式', '茶饮', '奶盖茶', '水果茶', '冰沙', '柠檬茶'],
    subjects: ['芋泥波波', '抹茶红豆', '生椰拿铁', '燕麦', '芒果', '草莓', '蓝莓', '蜜桃', '桂花', '黑糖', '红豆', '布丁', '西柚', '青提'],
  },
  'phone-digital': {
    suffix: ['5G 智能手机', 'Pro 智能手机', '平板', '智能手表', '降噪耳机', '蓝牙耳机', '充电宝', '数据线', '保护壳', '磁吸支架'],
    subjects: ['18 Pro Max', '17 Pro', 'X9', 'Air 14', 'Mini', 'Lite', 'Note', 'S Ultra', 'Fold', 'Neo', 'SE', 'Plus'],
  },
  'computer-office': {
    suffix: ['轻薄本', '游戏本', '显示器', '机械键盘', '无线鼠标', 'USB 集线器', '笔记本支架', '护眼台灯', '路由器', '移动硬盘'],
    subjects: ['Book Air 14', 'Book Pro 16', 'X1 Carbon', '27寸 4K', '75 配列', '人体工学', '4K 屏', 'RGB'],
  },
  'home-appliance': {
    suffix: ['扫地机器人', '空气净化器', '电饭煲', '破壁机', '电水壶', '吸尘器', '加湿器', '电烤箱', '电压力锅', '挂烫机'],
    subjects: ['Mini', 'Pro', 'X7', 'Air', '智能版', '大容量', '静音', '柔风'],
  },
  fashion: {
    suffix: ['T恤', '衬衫', '卫衣', '休闲裤', '牛仔裤', '风衣', '羽绒服', '运动鞋', '帆布鞋', '双肩包'],
    subjects: ['纯色', '条纹', '格子', '宽松', '修身', '联名款', '基础款', '春秋', '加绒'],
  },
  'beauty-care': {
    suffix: ['面霜', '精华液', '防晒霜', '口红', '粉底液', '卸妆水', '洗发水', '沐浴露', '面膜', '香水'],
    subjects: ['保湿', '美白', '抗皱', '清爽', '滋润', '哑光', '持妆', '温和'],
  },
  'food-drink': {
    suffix: ['坚果', '果干', '膨化零食', '气泡水', '咖啡液', '茶包', '米', '油', '调味料', '巧克力'],
    subjects: ['混合', '原味', '海盐', '低糖', '无糖', '整箱', '小包装', '分享装'],
  },
  'sports-outdoor': {
    suffix: ['跑步鞋', '瑜伽垫', '哑铃', '跳绳', '露营帐篷', '登山包', '骑行头盔', '瑜伽裤', '护膝', '运动水壶'],
    subjects: ['透气', '防滑', '加厚', '轻量', '专业', '入门', '防雨', '速干'],
  },
  'books-stationery': {
    suffix: ['小说', '散文集', '科普读物', '教辅', '字帖', '笔记本', '钢笔', '中性笔', '文件夹', '便签'],
    subjects: ['畅销', '经典', '新版', '精装', '套装', '限量', '签名版', '纪念版'],
  },
  'pet-life': {
    suffix: ['主粮', '零食', '猫砂', '牵引绳', '猫窝', '狗窝', '宠物玩具', '梳子', '饮水器', '食盆'],
    subjects: ['鸡肉味', '鱼肉味', '幼犬', '成猫', '通用', '低敏', '无谷', '冻干'],
  },
  'mom-baby-toy': {
    suffix: ['纸尿裤', '奶粉', '积木', '毛绒玩具', '桌游', '拼图', '安抚奶嘴', '洗护用品', '婴儿车', '安全座椅'],
    subjects: ['NB 码', 'S 码', 'M 码', 'L 码', '1 段', '2 段', '3 段', '大童'],
  },
  'local-service': {
    suffix: ['体验卡', '月卡', '私教课', '按摩套餐', 'SPA 套餐', '课程包', '训练计划', '团课次卡'],
    subjects: ['健身', '瑜伽', '普拉提', '肩颈', '足疗', '入门', '进阶', '30 天'],
  },
  membership: {
    suffix: ['视频会员月卡', '视频会员年卡', '音乐会员季卡', '云盘会员年卡', '联合会员年卡', '读书会员月卡'],
    subjects: ['黄金', '白金', '钻石', '尊享', '基础', '家庭'],
  },
  'travel-entertainment': {
    suffix: ['景点门票', '酒店套餐', '演出门票', '电影票', '展览票', '亲子套票', '温泉票'],
    subjects: ['成人', '儿童', '家庭', '周末', '平日', '节假日', '双人'],
  },
  'desk-toy': {
    suffix: ['键帽套装', '桌垫', '手办', '盲盒', '潮玩', '模型', '装饰摆件', '收纳盒'],
    subjects: ['主题', '限定', '联名', '经典', '夜光', '金属', '木质', '复古'],
  },
};

// ============================================================================
// 规格模板（按 productType 与 categoryId）
// ============================================================================

function specColor(values: Array<{ id: string; label: string }>): ProductSpecOption {
  return { id: 'color', name: '颜色', values };
}
function specFromValues(id: string, name: string, values: Array<{ id: string; label: string; priceDelta?: number }>): ProductSpecOption {
  return { id, name, values };
}

// 颜色池
const COLOR_POOL: Record<string, { id: string; label: string }[]> = {
  phone: [
    { id: 'black', label: '曜石黑' },
    { id: 'silver', label: '月岩银' },
    { id: 'blue', label: '远峰蓝' },
    { id: 'orange', label: '日落橙' },
    { id: 'green', label: '青瓷绿' },
    { id: 'purple', label: '星河紫' },
  ],
  fashion: [
    { id: 'black', label: '黑色' },
    { id: 'white', label: '白色' },
    { id: 'gray', label: '雾灰' },
    { id: 'beige', label: '米杏' },
    { id: 'navy', label: '藏青' },
    { id: 'khaki', label: '卡其' },
  ],
  beauty: [
    { id: 'natural', label: '自然色' },
    { id: 'ivory', label: '象牙白' },
    { id: 'honey', label: '蜜色' },
  ],
};

function buildSpecs(categoryId: CategoryId, type: ProductType, _rand: () => number): ProductSpecOption[] {
  const specs: ProductSpecOption[] = [];

  if (categoryId === 'takeout') {
    specs.push(
      specFromValues('sweetness', '甜度', [
        { id: 'no', label: '不另外加糖' },
        { id: 'three', label: '三分糖' },
        { id: 'five', label: '五分糖' },
        { id: 'seven', label: '七分糖' },
      ]),
    );
    specs.push(
      specFromValues('ice', '冰量', [
        { id: 'hot', label: '热饮' },
        { id: 'less', label: '少冰' },
        { id: 'normal', label: '正常冰' },
      ]),
    );
    specs.push(
      specFromValues('size', '规格', [
        { id: 'medium', label: '中杯', priceDelta: 0 },
        { id: 'large', label: '大杯', priceDelta: 3 },
      ]),
    );
    return specs;
  }

  if (categoryId === 'phone-digital' || categoryId === 'computer-office') {
    // 手机类复杂规格（文档 4.5）
    specs.push(specColor(COLOR_POOL.phone));
    specs.push(
      specFromValues('storage', '版本', [
        { id: '12_256', label: '12GB + 256GB', priceDelta: 0 },
        { id: '16_512', label: '16GB + 512GB', priceDelta: 800 },
        { id: '16_1t', label: '16GB + 1TB', priceDelta: 1600 },
      ]),
    );
    specs.push(
      specFromValues('service', '保障服务', [
        { id: 'none', label: '不需要保障', priceDelta: 0 },
        { id: 'screen', label: '1年碎屏保障', priceDelta: 299 },
        { id: 'care', label: '2年全保服务', priceDelta: 699 },
      ]),
    );
    return specs;
  }

  if (categoryId === 'fashion' || categoryId === 'sports-outdoor') {
    specs.push(specColor(COLOR_POOL.fashion));
    specs.push(
      specFromValues('size', '尺码', [
        { id: 's', label: 'S' },
        { id: 'm', label: 'M' },
        { id: 'l', label: 'L' },
        { id: 'xl', label: 'XL' },
        { id: 'xxl', label: 'XXL' },
      ]),
    );
    return specs;
  }

  if (categoryId === 'beauty-care') {
    specs.push(specColor(COLOR_POOL.beauty));
    specs.push(
      specFromValues('size', '规格', [
        { id: 'small', label: '30ml', priceDelta: 0 },
        { id: 'medium', label: '50ml', priceDelta: 60 },
        { id: 'large', label: '100ml', priceDelta: 150 },
      ]),
    );
    return specs;
  }

  if (categoryId === 'food-drink' || categoryId === 'pet-life' || categoryId === 'mom-baby-toy') {
    specs.push(
      specFromValues('size', '规格', [
        { id: 'small', label: '小包', priceDelta: 0 },
        { id: 'medium', label: '家庭装', priceDelta: 20 },
        { id: 'large', label: '整箱', priceDelta: 80 },
      ]),
    );
    return specs;
  }

  if (categoryId === 'home-appliance' || categoryId === 'desk-toy') {
    specs.push(specColor(COLOR_POOL.fashion));
    specs.push(
      specFromValues('version', '版本', [
        { id: 'standard', label: '标准版', priceDelta: 0 },
        { id: 'pro', label: 'Pro 版', priceDelta: 200 },
      ]),
    );
    return specs;
  }

  if (categoryId === 'books-stationery') {
    specs.push(
      specFromValues('version', '版本', [
        { id: 'paperback', label: '平装', priceDelta: 0 },
        { id: 'hardcover', label: '精装', priceDelta: 30 },
        { id: 'set', label: '套装', priceDelta: 80 },
      ]),
    );
    return specs;
  }

  // 本地生活 / 会员 / 旅行
  if (type === 'local_service' || type === 'travel') {
    specs.push(
      specFromValues('plan', '套餐', [
        { id: 'trial', label: '体验卡', priceDelta: 0 },
        { id: 'month', label: '月卡', priceDelta: 100 },
        { id: 'quarter', label: '季卡', priceDelta: 280 },
        { id: 'year', label: '年卡', priceDelta: 980 },
      ]),
    );
    return specs;
  }

  if (type === 'membership') {
    specs.push(
      specFromValues('duration', '时长', [
        { id: 'month', label: '月卡', priceDelta: 0 },
        { id: 'quarter', label: '季卡', priceDelta: 50 },
        { id: 'year', label: '年卡', priceDelta: 180 },
      ]),
    );
    return specs;
  }

  return specs.length > 0 ? specs : [
    specFromValues('version', '版本', [
      { id: 'standard', label: '标准版', priceDelta: 0 },
      { id: 'pro', label: 'Pro 版', priceDelta: 100 },
    ]),
  ];
}

// ============================================================================
// 价格区间与文案生成
// ============================================================================

function priceRangeFor(categoryId: CategoryId, type: ProductType): { min: number; max: number } {
  if (categoryId === 'takeout') return { min: 8, max: 38 };
  if (categoryId === 'phone-digital') return { min: 199, max: 8999 };
  if (categoryId === 'computer-office') return { min: 99, max: 12999 };
  if (categoryId === 'home-appliance') return { min: 49, max: 2999 };
  if (categoryId === 'fashion') return { min: 39, max: 899 };
  if (categoryId === 'beauty-care') return { min: 29, max: 699 };
  if (categoryId === 'food-drink') return { min: 9, max: 199 };
  if (categoryId === 'sports-outdoor') return { min: 29, max: 1499 };
  if (categoryId === 'books-stationery') return { min: 12, max: 199 };
  if (categoryId === 'pet-life') return { min: 19, max: 399 };
  if (categoryId === 'mom-baby-toy') return { min: 19, max: 599 };
  if (categoryId === 'local-service') return { min: 9, max: 1999 };
  if (categoryId === 'membership') return { min: 9, max: 388 };
  if (categoryId === 'travel-entertainment') return { min: 29, max: 1299 };
  if (categoryId === 'desk-toy') return { min: 19, max: 599 };
  // 兜底
  if (type === 'membership') return { min: 9, max: 388 };
  return { min: 19, max: 299 };
}

function pickN<T>(arr: T[], n: number, rand: () => number): T[] {
  if (n >= arr.length) return [...arr];
  const pool = [...arr];
  const result: T[] = [];
  for (let i = 0; i < n && pool.length > 0; i++) {
    const idx = Math.floor(rand() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
}

function randomPrice(rand: () => number, range: { min: number; max: number }): number {
  const { min, max } = range;
  const raw = min + rand() * (max - min);
  // 取 0.1 元或整数元
  if (max < 100) return Math.round(raw * 10) / 10;
  return Math.round(raw);
}

function originalPrice(price: number, rand: () => number): number | undefined {
  if (rand() < 0.55) return undefined;
  const uplift = 1.05 + rand() * 0.25;
  const orig = price * uplift;
  return orig < 100 ? Math.round(orig * 10) / 10 : Math.round(orig);
}

function couponTextFor(price: number, rand: () => number): string | undefined {
  if (rand() < 0.4) return undefined;
  const thresholds = [25, 59, 99, 199, 399, 1000, 2000];
  const valid = thresholds.filter((t) => t <= price * 1.5);
  if (valid.length === 0) return undefined;
  const threshold = valid[Math.floor(rand() * valid.length)];
  const discount = Math.max(5, Math.round(threshold * (0.08 + rand() * 0.12)));
  return `满 ${threshold} 减 ${discount}`;
}

function salesTextFor(categoryId: CategoryId, rand: () => number): string {
  if (categoryId === 'takeout') {
    const sales = [300, 800, 1500, 2500, 3000, 4200];
    return `月销 ${sales[Math.floor(rand() * sales.length)]}+`;
  }
  const opts = ['200人加购', '500人加购', '2千人加购', '5千人加购', '1万人加购', '3万人加购'];
  return opts[Math.floor(rand() * opts.length)];
}

function deliveryTextFor(categoryId: CategoryId, type: ProductType, rand: () => number): string {
  if (categoryId === 'takeout') {
    const min = 28 + Math.floor(rand() * 18); // 28-45
    return `预计 ${min} 分钟送达`;
  }
  if (type === 'physical') {
    const hours = [12, 24, 36, 48];
    const h = hours[Math.floor(rand() * hours.length)];
    if (h <= 24) return `预计 ${h} 小时内送达`;
    return `预计明天 ${18 + Math.floor(rand() * 4)}:00 前送达`;
  }
  if (type === 'membership') return '即时生效';
  if (type === 'local_service') return '购买后即可到店核销';
  if (type === 'travel') return '电子凭证即时发送';
  return '即时生效';
}

function descriptionFor(_title: string, brand: string | undefined, categoryId: CategoryId): string {
  const brandText = brand ? `${brand}出品。` : '';
  if (categoryId === 'takeout') return `${brandText}现做现送，新鲜热乎，规格可选。`;
  if (categoryId === 'phone-digital' || categoryId === 'computer-office') {
    return `${brandText}面向性能与体验用户的优选机型，规格齐全，支持以旧换新。`;
  }
  if (categoryId === 'fashion') return `${brandText}基础百搭款，面料舒适，多色多码可选。`;
  if (categoryId === 'beauty-care') return `${brandText}温和配方，适合日常使用，规格可选。`;
  if (categoryId === 'local-service') return `${brandText}体验门槛低，适合先试后买，到期可续。`;
  if (categoryId === 'membership') return `${brandText}权益即时生效，可叠加联合会员。`;
  return `${brandText}日常优选，性价比合适。`;
}

function detailBulletsFor(categoryId: CategoryId, rand: () => number): string[] {
  const BULLETS: Record<CategoryId, string[]> = {
    takeout: ['现做现送', '可选糖冰', '食安封签', '准时宝保障'],
    'phone-digital': ['高亮度护眼屏', '长续航电池', '旗舰影像模组', '高性能处理器', '12 期免息'],
    'computer-office': ['高色域屏', '快速充电', '轻薄便携', '强散热'],
    'home-appliance': ['智能控制', '静音运行', '节能省电', '一键操作'],
    fashion: ['亲肤面料', '多色多码', '基础百搭', '易打理'],
    'beauty-care': ['温和配方', '质地清爽', '日常可用', '便携包装'],
    'food-drink': ['整箱更优惠', '保质期长', '分享装', '原味浓郁'],
    'sports-outdoor': ['防滑耐磨', '透气速干', '轻量便携', '专业级'],
    'books-stationery': ['印刷清晰', '纸张优良', '装帧精美', '正版授权'],
    'pet-life': ['原料安全', '适口性好', '小包装', '均衡营养'],
    'mom-baby-toy': ['材质安全', '通过检测', '适合年龄段', '易清洗'],
    'local-service': ['体验门槛低', '有效期长', '免费改约', '门店多'],
    membership: ['即时生效', '可叠加', '联合会员', '续费方便'],
    'travel-entertainment': ['电子凭证', '免预约', '改期灵活', '亲子友好'],
    'desk-toy': ['做工精细', '色彩还原', '桌面美化', '限量发行'],
  };
  return pickN(BULLETS[categoryId], 3 + Math.floor(rand() * 2), rand);
}

function reviewsFor(categoryId: CategoryId, rand: () => number, reviewCount: number): Review[] {
  const count = Math.min(reviewCount, 3 + Math.floor(rand() * 3)); // 显示 3-5 条
  const reviews: Review[] = [];
  for (let i = 0; i < count; i++) {
    const dayOffset = Math.floor(rand() * 60) + 1;
    const d = new Date();
    d.setDate(d.getDate() - dayOffset);
    reviews.push({
      id: `rv-${categoryId}-${i}-${Math.floor(rand() * 100000)}`,
      userName: REVIEW_USER_NAMES[Math.floor(rand() * REVIEW_USER_NAMES.length)],
      rating: 4 + (rand() < 0.7 ? 1 : 0),
      content: REVIEW_TEMPLATES[Math.floor(rand() * REVIEW_TEMPLATES.length)],
      createdAt: d.toISOString(),
    });
  }
  return reviews;
}

// ============================================================================
// 标志性商品（文档 4.5/4.6 范例，必须存在）
// ============================================================================

function buildFlagshipPhone(): Product {
  return {
    id: 'phone_qingtian_18_pro_max',
    storeId: 'sky-digital',
    categoryId: 'phone-digital',
    type: 'physical',
    brand: '晴天',
    title: '晴天 18 Pro Max 5G 智能手机',
    subtitle: '旗舰影像芯片｜高刷护眼屏｜全天候续航',
    price: 6999,
    originalPrice: 7599,
    couponText: '领券立减 300',
    promotionTags: ['限时补贴', '12期免息', '以旧换新'],
    image: 'gen:phone-digital:phone_qingtian_18_pro_max',
    images: ['gen:phone-digital:phone_qingtian_18_pro_max'],
    specs: [
      specColor([
        { id: 'black', label: '曜石黑' },
        { id: 'silver', label: '月岩银' },
        { id: 'blue', label: '远峰蓝' },
        { id: 'orange', label: '日落橙' },
      ]),
      specFromValues('storage', '版本', [
        { id: '12_256', label: '12GB + 256GB', priceDelta: 0 },
        { id: '16_512', label: '16GB + 512GB', priceDelta: 800 },
        { id: '16_1t', label: '16GB + 1TB', priceDelta: 1600 },
      ]),
      specFromValues('service', '保障服务', [
        { id: 'none', label: '不需要保障', priceDelta: 0 },
        { id: 'screen', label: '1年碎屏保障', priceDelta: 299 },
        { id: 'care', label: '2年全保服务', priceDelta: 699 },
      ]),
    ],
    services: ['7天无理由', '顺丰配送', '12期免息', '价保 7 天'],
    rating: 4.8,
    reviewCount: 18342,
    salesText: '2万人加购',
    deliveryText: '预计明日达',
    description: '一款面向高性能与影像体验用户的旗舰手机。',
    detailBullets: ['高亮度护眼屏', '长续航电池', '旗舰影像模组', '高性能处理器'],
    reviews: [
      { id: 'rv-flag-1', userName: '老客户了', rating: 5, content: '使用一周后追评：稳定没有问题。', createdAt: '2026-06-15T08:00:00.000Z' },
      { id: 'rv-flag-2', userName: '颜控一枚', rating: 5, content: '外观挺喜欢，先加入收藏了。', createdAt: '2026-06-20T12:00:00.000Z' },
      { id: 'rv-flag-3', userName: '用户 8821', rating: 4, content: '物流比想象中快，包装也结实。', createdAt: '2026-06-25T10:00:00.000Z' },
    ],
    createdAt: '2026-05-01T00:00:00.000Z',
  };
}

function buildFlagshipMilkTea(): Product {
  return {
    id: 'milk_tea_taro_bobo',
    storeId: 'cloud-milk-tea',
    categoryId: 'takeout',
    type: 'takeout',
    brand: '青柚',
    title: '芋泥波波奶茶',
    subtitle: '芋泥厚乳｜软糯波波｜可选糖冰',
    price: 18,
    originalPrice: 23,
    couponText: '满 25 减 5',
    promotionTags: ['店铺热卖', '第二杯半价'],
    image: 'gen:takeout:milk_tea_taro_bobo',
    images: ['gen:takeout:milk_tea_taro_bobo'],
    specs: [
      specFromValues('sweetness', '甜度', [
        { id: 'no', label: '不另外加糖' },
        { id: 'three', label: '三分糖' },
        { id: 'five', label: '五分糖' },
        { id: 'seven', label: '七分糖' },
      ]),
      specFromValues('ice', '冰量', [
        { id: 'hot', label: '热饮' },
        { id: 'less', label: '少冰' },
        { id: 'normal', label: '正常冰' },
      ]),
      specFromValues('size', '规格', [
        { id: 'medium', label: '中杯', priceDelta: 0 },
        { id: 'large', label: '大杯', priceDelta: 3 },
      ]),
    ],
    services: ['30分钟达', '准时宝', '食安封签'],
    rating: 4.7,
    reviewCount: 5288,
    salesText: '月销 3000+',
    deliveryText: '预计 38 分钟送达',
    description: '青柚奶茶铺招牌，芋泥厚乳与软糯波波的经典组合。',
    detailBullets: ['现做现送', '可选糖冰', '食安封签', '准时宝保障'],
    reviews: [
      { id: 'rv-mt-1', userName: '小喵', rating: 5, content: '包装挺好，和页面描述一致。', createdAt: '2026-06-28T08:00:00.000Z' },
      { id: 'rv-mt-2', userName: '夜行人', rating: 5, content: '客服回复比较快，规格解释清楚。', createdAt: '2026-06-29T12:00:00.000Z' },
      { id: 'rv-mt-3', userName: '囤货党', rating: 4, content: '送达时间在预期内，整体体验不错。', createdAt: '2026-06-30T10:00:00.000Z' },
    ],
    createdAt: '2026-04-01T00:00:00.000Z',
  };
}

// ============================================================================
// 主生成器
// ============================================================================

let cachedProducts: Product[] | null = null;
let cachedProductMap: Map<string, Product> | null = null;

function buildProduct(
  categoryId: CategoryId,
  category: Category,
  store: Store,
  index: number,
  rand: () => number,
): Product {
  const type = category.productType;
  const titleParts = CATEGORY_TITLE_PARTS[categoryId];
  const brand = BRANDS[Math.floor(rand() * BRANDS.length)];
  const subject = titleParts.subjects[Math.floor(rand() * titleParts.subjects.length)];
  const suffix = titleParts.suffix[Math.floor(rand() * titleParts.suffix.length)];

  // 构造 title，避免重复：品牌 + subject + suffix
  const title = `${brand} ${subject} ${suffix}`;
  const id = `gen-${categoryId}-${index}`;

  const range = priceRangeFor(categoryId, type);
  const price = randomPrice(rand, range);
  const originalPriceVal = originalPrice(price, rand);
  const coupon = couponTextFor(price, rand);
  const promoTags = pickN(PROMOTION_TAG_POOL, Math.floor(rand() * 4), rand);
  const servicesPool = SERVICE_POOL[type] ?? SERVICE_POOL.physical;
  const services = pickN(servicesPool, Math.min(servicesPool.length, 2 + Math.floor(rand() * 2)), rand);
  const rating = Math.round((4.1 + rand() * 0.8) * 10) / 10; // 4.1-4.9
  const reviewCount = Math.floor(rand() * 20000) + 50;
  const salesText = salesTextFor(categoryId, rand);
  const deliveryText = deliveryTextFor(categoryId, type, rand);
  const description = descriptionFor(title, brand, categoryId);
  const detailBullets = detailBulletsFor(categoryId, rand);
  const reviews = reviewsFor(categoryId, rand, reviewCount);
  const specs = buildSpecs(categoryId, type, rand);

  // 简单 createdAt：最近 90 天内随机
  const dayOffset = Math.floor(rand() * 90);
  const created = new Date();
  created.setDate(created.getDate() - dayOffset);

  return {
    id,
    storeId: store.id,
    categoryId,
    type,
    title,
    subtitle: `${brand}出品 · ${suffix}`,
    brand,
    price,
    originalPrice: originalPriceVal,
    couponText: coupon,
    promotionTags: promoTags,
    image: `gen:${categoryId}:${id}`,
    images: [`gen:${categoryId}:${id}`],
    specs,
    services,
    rating,
    reviewCount,
    salesText,
    deliveryText,
    description,
    detailBullets,
    reviews,
    createdAt: created.toISOString(),
  };
}

function generateAll(): Product[] {
  if (cachedProducts) return cachedProducts;

  const products: Product[] = [];

  // 标志性商品优先（文档 4.5/4.6 范例）
  products.push(buildFlagshipPhone());
  products.push(buildFlagshipMilkTea());

  for (const category of categories) {
    const categoryId = category.id;
    const categoryStores = stores.filter((s) => s.categoryId === categoryId);
    if (categoryStores.length === 0) continue;

    const quota = CATEGORY_QUOTAS[categoryId];
    // 减去已加入的标志性商品（手机/外卖各 1 个）
    const already = products.filter((p) => p.categoryId === categoryId).length;
    const target = Math.max(0, quota - already);

    for (let i = 0; i < target; i++) {
      const seedKey = `${SEED}-${categoryId}-${i}`;
      const rand = mulberry32(hashString(seedKey));
      const store = categoryStores[Math.floor(rand() * categoryStores.length)];
      // 跳过标志性商品的 id，避免重复
      const product = buildProduct(categoryId, category, store, i, rand);
      // 跳过与标志性商品重名（概率极低，但兜底）
      if (products.some((p) => p.id === product.id || p.title === product.title)) {
        // 加序号避免重名
        product.title = `${product.title} ${i}`;
        product.id = `${product.id}-${i}`;
        product.image = `gen:${categoryId}:${product.id}`;
        product.images = [product.image];
      }
      products.push(product);
    }
  }

  cachedProducts = products;
  cachedProductMap = new Map(products.map((p) => [p.id, p]));
  return products;
}

export const generatedProducts: Product[] = generateAll();

export const productMap: Map<string, Product> = cachedProductMap ?? new Map();

export function getProduct(productId: string): Product | undefined {
  return productMap.get(productId);
}

export function getProductsByStore(storeId: string): Product[] {
  return generatedProducts.filter((p) => p.storeId === storeId);
}

export function getProductsByCategory(categoryId: CategoryId): Product[] {
  return generatedProducts.filter((p) => p.categoryId === categoryId);
}

export function getFeaturedProducts(limit: number): Product[] {
  // 取评分高、销量大的若干商品
  const sorted = [...generatedProducts].sort((a, b) => {
    const scoreA = a.rating * 1000 + a.reviewCount * 0.01;
    const scoreB = b.rating * 1000 + b.reviewCount * 0.01;
    return scoreB - scoreA;
  });
  return sorted.slice(0, limit);
}

export function searchProducts(keyword: string): Product[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  return generatedProducts.filter(
    (p) =>
      p.title.toLowerCase().includes(kw) ||
      (p.brand?.toLowerCase().includes(kw) ?? false) ||
      p.subtitle.toLowerCase().includes(kw) ||
      p.promotionTags.some((t) => t.toLowerCase().includes(kw)),
  );
}

export function getRelatedProducts(product: Product, limit: number): Product[] {
  return generatedProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, limit);
}

export function getTotalProductCount(): number {
  return generatedProducts.length;
}

export function getCategoryCount(): number {
  return categories.length;
}

export function getStoreCount(): number {
  return stores.length;
}

// 重置缓存（仅供测试使用）。
export function __resetCacheForTests(): void {
  cachedProducts = null;
  cachedProductMap = null;
}
