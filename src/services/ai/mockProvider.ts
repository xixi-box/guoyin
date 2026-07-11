// V2 Mock AI Provider。
// 返回结合商品 / 订单上下文的真实风格回复（文档 9.x 示例）。
// 不玩梗，不频繁出现「虚拟/假的」，仅边界问题触发明确说明。

import type {
  GenerateAgentReplyParams,
  Order,
  OrderStatus,
  Product,
  RoleType,
  Store,
} from '../../types';
import { BOUNDARY_REPLY, isBoundaryQuestion } from './prompts';
import {
  computeETA,
  pickRiderDistance,
  pickRiderName,
  statusLabel,
} from '../orderService';

// ============================================================================
// 各角色回复模板（结合上下文）
// ============================================================================

interface MockContext {
  roleType: RoleType;
  store?: Store;
  product?: Product;
  order?: Order;
  userMessage: string;
}

function productContext(product?: Product): string {
  if (!product) return '';
  const parts: string[] = [];
  if (product.title) parts.push(product.title);
  if (product.brand) parts.push(`品牌：${product.brand}`);
  if (product.price) parts.push(`价格：¥${product.price.toFixed(2)}`);
  if (product.couponText) parts.push(`优惠：${product.couponText}`);
  if (product.promotionTags.length > 0) parts.push(`活动：${product.promotionTags.join('、')}`);
  if (product.specs.length > 0) {
    const specSummary = product.specs.map((s) => s.name).join('、');
    parts.push(`可选规格：${specSummary}`);
  }
  return parts.join('；');
}

function storeContext(store?: Store): string {
  if (!store) return '';
  return `${store.name}（评分 ${store.rating}，月销 ${store.monthlySales}）`;
}

// 商家客服回复（文档 9.2 示例）
function merchantReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const { product, store } = ctx;
  const msg = ctx.userMessage.toLowerCase();

  if (product) {
    if (msg.includes('版本') || msg.includes('哪个') || msg.includes('推荐') || msg.includes('怎么选')) {
      if (product.categoryId === 'phone-digital') {
        return '如果你主要是日常使用和拍照，12GB+256GB 就够了；如果你经常拍视频或装很多大型应用，可以选 16GB+512GB。现在 512GB 版本有 300 元券，性价比更高。';
      }
      if (product.specs.length > 0) {
        const firstSpec = product.specs[0];
        const values = firstSpec.values.map((v) => v.label).join('、');
        return `这个商品支持${firstSpec.name}：${values}。如果不确定，可以选默认款，后续也能联系客服调整。`;
      }
    }
    if (msg.includes('优惠') || msg.includes('券') || msg.includes('便宜')) {
      return product.couponText
        ? `当前${product.title}有「${product.couponText}」可用，加上店铺活动到手价更合适。`
        : `${product.title}目前是店铺活动价，可以加入购物车稍后看其他优惠组合。`;
    }
    if (msg.includes('发货') || msg.includes('配送') || msg.includes('什么时候') || msg.includes('多久')) {
      return `${product.title}${product.deliveryText}。${store ? `${store.name}会尽快安排。` : ''}`;
    }
    if (msg.includes('评价') || msg.includes('好不好')) {
      return `${product.title}当前评分 ${product.rating}，${product.reviewCount} 条评价。整体反馈集中在规格选择清晰和送达时间合理。`;
    }
    // 默认：结合商品上下文
    return `${productContext(product)}。如果还有规格或活动问题，可以继续问我。`;
  }

  if (store) {
    return `${storeContext(store)}。店铺公告：${store.announcement}`;
  }

  return '你好，我是商家客服，有什么可以帮你的吗？';
}

// 骑手回复（文档 9.3 示例）
function riderReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const { order } = ctx;
  const msg = ctx.userMessage;

  if (!order) {
    return '你好，我是骑手，订单信息加载中。';
  }

  if (msg.includes('到哪') || msg.includes('多久') || msg.includes('什么时候') || msg.includes('预计')) {
    const distance = pickRiderDistance(order);
    const eta = computeETA(order);
    return `当前距离你 ${distance}，${eta}。`;
  }
  if (msg.includes('取') || msg.includes('取餐') || msg.includes('开始')) {
    if (order.status === 'preparing' || order.status === 'rider_assigned') {
      return '商家还在制作餐品，制作完成后我会立刻取餐出发。';
    }
    if (order.status === 'picked_up' || order.status === 'delivering' || order.status === 'arriving') {
      return '我已取到餐，正在前往你的地址。';
    }
    return `订单当前状态：${statusLabel(order)}。`;
  }
  // 默认
  const distance = pickRiderDistance(order);
  return `我是骑手${pickRiderName(order)}，当前距离你 ${distance}，${computeETA(order)}。`;
}

// 快递员回复（文档 9.4 示例）
function courierReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const { order } = ctx;
  const msg = ctx.userMessage.toLowerCase();

  if (!order) {
    return '你好，我是快递员，订单信息加载中。';
  }

  if (msg.includes('今天') || msg.includes('能到') || msg.includes('什么时候') || msg.includes('预计')) {
    return `目前包裹${statusLabel(order)}，${computeETA(order)}。派送前会更新状态。`;
  }
  if (msg.includes('到哪') || msg.includes('进度')) {
    return `订单当前：${statusLabel(order)}。${computeETA(order)}。`;
  }
  // 默认
  return `包裹${statusLabel(order)}，${computeETA(order)}。`;
}

// 平台客服回复
function customerServiceReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const { order, product } = ctx;
  const msg = ctx.userMessage.toLowerCase();

  if (order) {
    if (msg.includes('取消')) {
      return '订单提交后可以申请取消，但已进入备货/打包阶段的订单可能无法取消。如需取消可以说明原因，我帮你确认状态。';
    }
    if (msg.includes('进度') || msg.includes('到哪') || msg.includes('状态')) {
      return `订单当前状态：${statusLabel(order)}，${computeETA(order)}。`;
    }
    return `订单${statusLabel(order)}，${computeETA(order)}。如有规格或地址需要调整，可以告诉我。`;
  }

  if (product) {
    return `${productContext(product)}。如果有规格或活动问题可以继续问。`;
  }

  return '你好，我是平台客服，可以帮你确认订单、调整规格、查看进度。';
}

// 健身顾问回复（文档 9.6 示例）
function fitnessConsultantReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const msg = ctx.userMessage.toLowerCase();

  if (msg.includes('年卡') || msg.includes('直接办')) {
    return '如果你之前没有稳定训练习惯，建议先从月卡或 10 次卡开始。等每周能稳定去 2 次以上，再考虑年卡更合适。';
  }
  if (msg.includes('月卡') || msg.includes('体验') || msg.includes('开始')) {
    return '可以先从体验卡或月卡开始，每次训练间隔 1-2 天，让身体逐步适应。第一周建议安排 2 次低强度训练。';
  }
  if (msg.includes('减脂') || msg.includes('减肥') || msg.includes('瘦')) {
    return '减脂建议先从每周 3 次有氧 + 1 次力量训练开始，搭配饮食记录。月卡期间可以建立基础节奏。';
  }
  if (msg.includes('增肌') || msg.includes('练大')) {
    return '增肌需要稳定的训练频率和充足蛋白摄入。建议先从月卡熟悉动作，再考虑季卡或年卡加大频率。';
  }
  return '健身建议先从体验卡开始，确认自己能坚持再去考虑月卡或更长周期。前 2 周建议每周 2-3 次低强度训练。';
}

// 售后回复（文档 9.5 示例）
function afterSalesReply(ctx: MockContext): string {
  if (isBoundaryQuestion(ctx.userMessage)) return BOUNDARY_REPLY;
  const { order, product } = ctx;
  const msg = ctx.userMessage.toLowerCase();

  if (msg.includes('还是想买') || msg.includes('想买')) {
    return '可以把它加入明日提醒。如果明天你仍然觉得它能明显提升使用体验，再考虑真实购买会更稳妥。';
  }
  if (msg.includes('复盘') || msg.includes('总结')) {
    if (order) {
      const amount = order.totalPrice.toFixed(2);
      return `本次体验订单金额：¥${amount}。实际支付：¥0.00。这是一次${order.flow === 'takeout' ? '外卖奖励型' : order.flow === 'express' ? '购物计划型' : '权益体验型'}消费。如果 20 分钟后仍想购买，可以再考虑真实消费。`;
    }
    return '可以复盘本次订单，看看是刚需、奖励型消费还是新鲜感消费。';
  }
  if (msg.includes('退') || msg.includes('换')) {
    return '当前是模拟体验订单，不产生真实退款。如果对商品体验不满意，可以再来一单尝试其他规格。';
  }
  if (product) {
    return `${product.title}的体验如何？如果只是新鲜感消费，建议加入收藏，过几天再判断是否真的需要。`;
  }
  return '我可以帮你复盘这次下单：是刚需、奖励型消费、新鲜感消费还是身份想象型消费？建议要轻，最终决定权在你。';
}

// 系统回复
function systemReply(ctx: MockContext): string {
  const { order } = ctx;
  if (order) {
    return `订单状态：${statusLabel(order)}。${computeETA(order)}。`;
  }
  return '订单状态已更新。';
}

// ============================================================================
// 入口
// ============================================================================

function pickReply(ctx: MockContext): string {
  switch (ctx.roleType) {
    case 'merchant':
      return merchantReply(ctx);
    case 'rider':
      return riderReply(ctx);
    case 'courier':
      return courierReply(ctx);
    case 'customer_service':
      return customerServiceReply(ctx);
    case 'fitness_consultant':
      return fitnessConsultantReply(ctx);
    case 'after_sales':
      return afterSalesReply(ctx);
    case 'system':
      return systemReply(ctx);
  }
}

export async function mockGenerateAgentReply(params: GenerateAgentReplyParams): Promise<string> {
  // 模拟延迟
  await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));
  return pickReply({
    roleType: params.roleType,
    store: params.store,
    product: params.product,
    order: params.order,
    userMessage: params.userMessage,
  });
}

export async function mockGenerateStatusMessage(params: {
  order: Order;
  status: OrderStatus;
}): Promise<string> {
  // 用 buildStatusMessage 的文案，但保留 mock 接口的异步签名
  const { order, status } = params;
  const label = statusLabel({ ...order, status });
  return `${label}。${computeETA({ ...order, status })}。`;
}
