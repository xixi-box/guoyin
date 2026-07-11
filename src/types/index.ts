// 过瘾商城 V2 核心数据模型，对应 V2 开发文档第 4/6/7 章。

// ============================================================================
// 品类与商品类型
// ============================================================================

/** V2 15 个大品类（文档 4.3）。 */
export type CategoryId =
  | 'takeout'
  | 'phone-digital'
  | 'computer-office'
  | 'home-appliance'
  | 'fashion'
  | 'beauty-care'
  | 'food-drink'
  | 'sports-outdoor'
  | 'books-stationery'
  | 'pet-life'
  | 'mom-baby-toy'
  | 'local-service'
  | 'membership'
  | 'travel-entertainment'
  | 'desk-toy';

/** 商品业务类型，决定订单走哪条状态机流（文档 4.4）。 */
export type ProductType =
  | 'takeout'
  | 'physical'
  | 'local_service'
  | 'membership'
  | 'travel'
  | 'digital_service';

/** 订单状态机流：外卖 / 快递 / 办卡会员（文档 6.2/6.3/6.4）。 */
export type OrderFlow = 'takeout' | 'express' | 'service';

// ============================================================================
// 品类 / 店铺 / 优惠券 / 促销
// ============================================================================

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  slogan: string;
  description: string;
  flow: OrderFlow;
  productType: ProductType;
}

export interface Coupon {
  id: string;
  text: string; // 满 30 减 8
  description: string;
  threshold: number;
  discount: number;
  scope: string; // 全场 / 数码 / 本地生活 / 会员
}

export interface Store {
  id: string;
  categoryId: CategoryId;
  name: string;
  cover: string; // 图片 URI（data URI 或渐变 key）
  rating: number;
  monthlySales: number;
  followers: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  announcement: string;
  tags: string[];
  coupons: Coupon[];
  shipFrom?: string; // 发货地（快递类店铺）
}

export interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  banner: string; // 横幅渐变 key 或 URI
  accent: string; // 强调色
  productIds: string[];
}

// ============================================================================
// 商品
// ============================================================================

export interface ProductSpecValue {
  id: string;
  label: string;
  priceDelta?: number;
  stock?: number;
}

/** V2 规格选项（文档 4.4）。 */
export interface ProductSpecOption {
  id: string;
  name: string;
  values: ProductSpecValue[];
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  content: string;
  createdAt: string;
}

/** V2 商品（文档 4.4）。 */
export interface Product {
  id: string;
  storeId: string;
  categoryId: CategoryId;
  type: ProductType;
  title: string;
  subtitle: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  couponText?: string;
  promotionTags: string[];
  image: string; // 主图 URI（data URI）
  images: string[]; // 轮播图
  specs: ProductSpecOption[];
  services: string[];
  rating: number;
  reviewCount: number;
  salesText: string;
  deliveryText: string;
  description: string;
  detailBullets: string[];
  reviews: Review[];
  createdAt: string;
}

// ============================================================================
// 购物车
// ============================================================================

/** selectedSpecs 是 Record<specId, valueId>。 */
export interface CartItem {
  productId: string;
  quantity: number;
  selectedSpecs: Record<string, string>;
  selected?: boolean; // 购物车选中态，旧数据兜底为 true
}

// ============================================================================
// 订单状态机
// ============================================================================

/**
 * 三套流的并集 + 通用终态。
 * takeout: submitted → accepted → preparing → rider_assigned → picked_up → delivering → arriving → delivered
 * express:  paid → warehouse → packed → linehaul → transfer → local_station → out_for_delivery → delivered
 * service:  submitted → reviewing → activating → activated
 * 通用：    completed / cancelled
 */
export type OrderStatus =
  // takeout
  | 'submitted'
  | 'accepted'
  | 'preparing'
  | 'rider_assigned'
  | 'picked_up'
  | 'delivering'
  | 'arriving'
  | 'delivered'
  // express
  | 'paid'
  | 'warehouse'
  | 'packed'
  | 'linehaul'
  | 'transfer'
  | 'local_station'
  | 'out_for_delivery'
  // service
  | 'reviewing'
  | 'activating'
  | 'activated'
  // 通用终态
  | 'completed'
  | 'cancelled';

// ============================================================================
// AI 角色
// ============================================================================

export type RoleType =
  | 'merchant'
  | 'rider'
  | 'courier'
  | 'customer_service'
  | 'fitness_consultant'
  | 'after_sales'
  | 'system';

export interface AgentMessage {
  id: string;
  roleType: RoleType;
  roleName: string;
  content: string;
  createdAt: string;
}

// ============================================================================
// 订单
// ============================================================================

export interface OrderItem {
  productId: string;
  productTitle: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  selectedSpecs: Record<string, string>;
  specLabel: string; // 规格摘要文案，如「七分糖 / 少冰 / 中杯」
}

export interface OrderTimelineItem {
  status: OrderStatus;
  label: string;
  time: string;
}

export interface Order {
  id: string;
  flow: OrderFlow; // 决定状态机
  type: ProductType; // 商品业务类型，供 AI 上下文使用
  storeId: string;
  storeName: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  note: string;
  address: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineItem[];
  messages: AgentMessage[];
  etaText: string; // 计算后的展示文案
  cancelled?: boolean;
}

// ============================================================================
// AI 配置
// ============================================================================

export type AIMode = 'longcat' | 'custom' | 'mock';

export interface AIConfig {
  mode: AIMode;
  baseUrl: string;
  model: string;
  apiKey?: string;
  maxTokens: number;
  temperature: number;
}

export interface PersistedState {
  cart: CartItem[];
  orders: Order[];
  settings: AIConfig;
  stats?: Stats;
}

/** 省钱 / 减热量 / 订单数累计统计（开发文档外新增的沉浸式子系统）。 */
export interface Stats {
  totalSaved: number; // 累计省下金额（元）
  totalCaloriesAvoided: number; // 累计减少摄入（千卡）
  orderCount: number; // 累计下单数
}

// ============================================================================
// 地图（文档 7）
// ============================================================================

export interface MapPoint {
  id: string;
  label: string;
  x: number; // 0-100
  y: number; // 0-100
  type: 'store' | 'rider' | 'user' | 'warehouse' | 'station' | 'courier';
}

// ============================================================================
// AI Provider 接口
// ============================================================================

export interface GenerateAgentReplyParams {
  roleType: RoleType;
  store?: Store;
  product?: Product;
  order?: Order;
  userMessage: string;
  conversationHistory: AgentMessage[];
}

export interface AIProvider {
  generateAgentReply(params: GenerateAgentReplyParams): Promise<string>;
  generateStatusMessage(params: {
    roleType: RoleType;
    order: Order;
    status: OrderStatus;
  }): Promise<string>;
  testConnection?: () => Promise<{ ok: boolean; message: string }>;
}

/** 状态流中每一项的描述（文档 6.x）。 */
export interface StatusFlowItem {
  status: OrderStatus;
  label: string;
  messageRole: RoleType;
  durationMin?: number; // takeout / service 流用
  durationHour?: number; // express 流用
}
