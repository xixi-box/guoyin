// 过瘾商城 V2 订单状态机。
// 三套独立流（文档 6.2/6.3/6.4）：
// - takeout：8 状态，30-45 分钟
// - express：8 状态，12-48 小时
// - service：4 状态，1-5 分钟
// 文案遵循文档 9.x 示例，保持沉浸式。

import type {
  AgentMessage,
  MapPoint,
  Order,
  OrderFlow,
  OrderStatus,
  ProductType,
  RoleType,
  StatusFlowItem,
} from '../types';
import { makeId } from '../utils/id';
import { EXPRESS_NODES, RIDER_NAMES } from '../data/logistics';

// ============================================================================
// 状态流定义（文档 6.2/6.3/6.4）
// ============================================================================

export const STATUS_FLOWS: Record<OrderFlow, StatusFlowItem[]> = {
  takeout: [
    { status: 'submitted', label: '订单已提交', messageRole: 'system', durationMin: 1 },
    { status: 'accepted', label: '商家已接单', messageRole: 'merchant', durationMin: 2 },
    { status: 'preparing', label: '餐品制作中', messageRole: 'merchant', durationMin: 12 },
    { status: 'rider_assigned', label: '骑手已接单', messageRole: 'rider', durationMin: 3 },
    { status: 'picked_up', label: '骑手已取餐', messageRole: 'rider', durationMin: 4 },
    { status: 'delivering', label: '正在送达', messageRole: 'rider', durationMin: 16 },
    { status: 'arriving', label: '即将送达', messageRole: 'rider', durationMin: 3 },
    { status: 'delivered', label: '订单已送达', messageRole: 'system', durationMin: 0 },
  ],
  express: [
    { status: 'paid', label: '订单已提交', messageRole: 'system', durationHour: 0.2 },
    { status: 'warehouse', label: '仓库已接单', messageRole: 'customer_service', durationHour: 2 },
    { status: 'packed', label: '商品已打包', messageRole: 'customer_service', durationHour: 3 },
    { status: 'linehaul', label: '运输中', messageRole: 'courier', durationHour: 12 },
    { status: 'transfer', label: '到达中转站', messageRole: 'courier', durationHour: 8 },
    { status: 'local_station', label: '到达本地配送站', messageRole: 'courier', durationHour: 4 },
    { status: 'out_for_delivery', label: '快递员派送中', messageRole: 'courier', durationHour: 3 },
    { status: 'delivered', label: '已签收', messageRole: 'system', durationHour: 0 },
  ],
  service: [
    { status: 'submitted', label: '订单已提交', messageRole: 'system', durationMin: 0.5 },
    { status: 'reviewing', label: '权益确认中', messageRole: 'customer_service', durationMin: 1 },
    { status: 'activating', label: '正在开通权益', messageRole: 'customer_service', durationMin: 1 },
    { status: 'activated', label: '权益已生效', messageRole: 'system', durationMin: 0 },
  ],
};

export const ROLE_NAMES: Record<RoleType, string> = {
  merchant: '商家客服',
  rider: '骑手',
  courier: '快递员',
  customer_service: '客服',
  fitness_consultant: '健身顾问',
  after_sales: '售后助手',
  system: '系统',
};

// ============================================================================
// 流选择
// ============================================================================

export function pickFlowByProductType(type: ProductType): OrderFlow {
  switch (type) {
    case 'takeout':
      return 'takeout';
    case 'physical':
      return 'express';
    case 'local_service':
    case 'membership':
    case 'travel':
    case 'digital_service':
      return 'service';
  }
}

export function getStatusFlow(flow: OrderFlow): StatusFlowItem[] {
  return STATUS_FLOWS[flow];
}

export function getStatusIndex(order: Order): number {
  return STATUS_FLOWS[order.flow].findIndex((item) => item.status === order.status);
}

// 订单总状态数（用于进度条百分比）。
export function flowLength(flow: OrderFlow): number {
  return STATUS_FLOWS[flow].length;
}

// 剩余分钟数（数值型，供 ETA 实时倒数用）。takeout/service 用 durationMin，express 用 durationHour*60。
export function remainingMinutes(order: Order): number {
  const flow = STATUS_FLOWS[order.flow];
  const idx = flow.findIndex((s) => s.status === order.status);
  if (idx < 0) return 0;
  let remainingMin = 0;
  for (let i = idx + 1; i < flow.length; i++) {
    const item = flow[i];
    if (item.durationMin) remainingMin += item.durationMin;
    if (item.durationHour) remainingMin += item.durationHour * 60;
  }
  return remainingMin;
}

// 进度百分比（0-100），已完成时为 100。
export function progressPercent(order: Order): number {
  const flow = STATUS_FLOWS[order.flow];
  const idx = getStatusIndex(order);
  if (idx < 0) return 0;
  if (idx >= flow.length - 1) return 100;
  return Math.round((idx / (flow.length - 1)) * 100);
}

export function canAdvance(order: Order): boolean {
  const flow = STATUS_FLOWS[order.flow];
  const idx = flow.findIndex((s) => s.status === order.status);
  // 已送达/已生效 视为完成；不可再推进
  if (order.status === 'delivered' || order.status === 'activated' || order.status === 'completed') return false;
  if (order.cancelled) return false;
  return idx >= 0 && idx < flow.length - 1;
}

export function nextStatus(order: Order): OrderStatus | null {
  if (!canAdvance(order)) return null;
  const flow = STATUS_FLOWS[order.flow];
  const idx = getStatusIndex(order);
  return idx >= 0 && idx < flow.length - 1 ? flow[idx + 1].status : null;
}

// ============================================================================
// 状态消息文案（文档 9.x 示例，沉浸式，不出现「虚拟/假的」）
// ============================================================================

const STATUS_MESSAGE_TEMPLATES: Record<OrderFlow, Record<OrderStatus, string>> = {
  takeout: {
    submitted: '订单已提交，正在通知商家接单。',
    accepted: '商家已接单，马上开始制作。',
    preparing: '餐品制作中，预计 12 分钟内完成。',
    rider_assigned: '骑手已接单，正在赶来商家取餐。',
    picked_up: '我已取到餐，正在前往你的地址。',
    delivering: '正在配送中，预计 3 分钟后送达。',
    arriving: '我快到了，可以留意一下门口。',
    delivered: '订单已送达，祝你用餐愉快。',
    // 兼容其他流的状态键，避免缺漏
    paid: '订单已提交。',
    warehouse: '订单已确认。',
    packed: '商品已打包。',
    linehaul: '运输中。',
    transfer: '到达中转站。',
    local_station: '到达本地配送站。',
    out_for_delivery: '派送中。',
    reviewing: '权益确认中。',
    activating: '正在开通权益。',
    activated: '权益已生效。',
    completed: '订单已完成。',
    cancelled: '订单已取消。',
  },
  express: {
    submitted: '订单已提交。',
    accepted: '商家已确认。',
    preparing: '商品备货中。',
    paid: '订单已提交，正在通知仓库。',
    warehouse: '仓库已接单，正在打包。',
    packed: '商品已打包，等待出库。',
    linehaul: '包裹已出库，正在干线运输，预计 12 小时内到达中转中心。',
    transfer: '包裹已到达华东中转中心，正在分拣。',
    local_station: '包裹已到达本地配送站，预计今天送达。',
    out_for_delivery: '快递员派送中，派送前会电话联系你。',
    delivered: '订单已签收，祝你使用愉快。',
    picked_up: '包裹已出库。',
    delivering: '运输中。',
    arriving: '派送中。',
    rider_assigned: '已分配快递员。',
    reviewing: '确认中。',
    activating: '处理中。',
    activated: '已完成。',
    completed: '订单已完成。',
    cancelled: '订单已取消。',
  },
  service: {
    submitted: '订单已提交，正在确认权益。',
    reviewing: '权益确认中，请稍候。',
    activating: '正在开通权益，预计 1 分钟内完成。',
    activated: '权益已生效，可以开始使用了。',
    accepted: '已确认。',
    preparing: '处理中。',
    picked_up: '处理中。',
    rider_assigned: '处理中。',
    delivering: '处理中。',
    arriving: '即将完成。',
    delivered: '已完成。',
    paid: '订单已提交。',
    warehouse: '处理中。',
    packed: '处理中。',
    linehaul: '处理中。',
    transfer: '处理中。',
    local_station: '处理中。',
    out_for_delivery: '处理中。',
    completed: '订单已完成。',
    cancelled: '订单已取消。',
  },
};

// 构造状态推进时追加的角色消息（同步、确定性，便于测试与定时器使用）。
export function buildStatusMessage(flow: OrderFlow, status: OrderStatus): AgentMessage {
  const flowItems = STATUS_FLOWS[flow];
  const item = flowItems.find((s) => s.status === status) ?? flowItems[0];
  const content = STATUS_MESSAGE_TEMPLATES[flow][status] ?? STATUS_MESSAGE_TEMPLATES.takeout.submitted;
  return {
    id: makeId('msg'),
    roleType: item.messageRole,
    roleName: ROLE_NAMES[item.messageRole],
    content,
    createdAt: new Date().toISOString(),
  };
}

// 推进订单到下一个状态，并追加时间线条目与角色消息。纯函数。
export function advanceOrder(order: Order): Order {
  if (!canAdvance(order)) return order;
  const flow = STATUS_FLOWS[order.flow];
  const idx = getStatusIndex(order);
  const next = flow[idx + 1];
  const now = new Date().toISOString();
  const message = buildStatusMessage(order.flow, next.status);

  return {
    ...order,
    status: next.status,
    updatedAt: now,
    timeline: [
      ...order.timeline,
      { status: next.status, label: next.label, time: now },
    ],
    messages: [...order.messages, message],
    etaText: computeETA({ ...order, status: next.status }),
  };
}

// ============================================================================
// ETA 计算（文档 6.x）
// ============================================================================

export function computeETA(order: Order): string {
  const flow = STATUS_FLOWS[order.flow];
  const idx = flow.findIndex((s) => s.status === order.status);
  if (idx < 0) return '订单状态异常';

  // 已完成/已签收
  if (order.status === 'delivered' || order.status === 'activated' || order.status === 'completed') {
    if (order.flow === 'takeout') return '订单已送达';
    if (order.flow === 'express') return '订单已签收';
    return '权益已生效';
  }

  // 计算剩余时长
  let remainingMin = 0;
  let remainingHour = 0;
  for (let i = idx + 1; i < flow.length; i++) {
    const item = flow[i];
    if (item.durationMin) remainingMin += item.durationMin;
    if (item.durationHour) remainingHour += item.durationHour;
  }

  if (order.flow === 'takeout') {
    if (remainingMin <= 0) return '即将送达';
    if (remainingMin < 60) return `预计 ${remainingMin} 分钟送达`;
    return `预计 ${Math.ceil(remainingMin / 60)} 小时送达`;
  }

  if (order.flow === 'express') {
    if (remainingHour <= 0) return '即将送达';
    if (remainingHour < 24) return `预计 ${Math.ceil(remainingHour)} 小时内送达`;
    const days = Math.ceil(remainingHour / 24);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + days);
    const hh = 18 + Math.floor(Math.random() * 4); // 18-21 点
    return `预计 ${tomorrow.getMonth() + 1} 月 ${tomorrow.getDate()} 日 ${hh}:00 前送达`;
  }

  // service
  if (remainingMin <= 0) return '权益已生效';
  if (remainingMin < 1) return '即将生效';
  return `预计 ${Math.ceil(remainingMin)} 分钟内生效`;
}

// ============================================================================
// 演示模式（文档 6.1）
// ============================================================================

let demoModeCache: boolean | null = null;

export function isDemoMode(): boolean {
  if (demoModeCache !== null) return demoModeCache;
  if (typeof window === 'undefined' || typeof window.location === 'undefined') {
    demoModeCache = false;
    return false;
  }
  const params = new URLSearchParams(window.location.search);
  demoModeCache = params.get('demo') === '1';
  return demoModeCache;
}

export function __resetDemoModeCacheForTests(): void {
  demoModeCache = null;
}

// 计算下一次推进的延迟（毫秒）。
// 默认：5-15s/状态；demo 模式：2-3s/状态。
// 外卖/service 用 durationMin 缩放，express 用 durationHour 缩放。
export function nextAdvanceDelayMs(order: Order): number {
  if (!canAdvance(order)) return 0;
  const flow = STATUS_FLOWS[order.flow];
  const idx = getStatusIndex(order);
  const next = flow[idx + 1];
  if (!next) return 0;

  if (isDemoMode()) {
    return 2000 + Math.floor(Math.random() * 1000); // 2-3s
  }

  // 默认：基于真实 duration 缩放，但保证 5-15s 之间
  const baseDuration = next.durationMin ?? (next.durationHour ?? 1) * 60;
  // 把分钟映射到 5-15s：1 分钟→5s，30 分钟→12s，60 分钟→15s
  const scaled = Math.min(15, Math.max(5, 4 + Math.log2(baseDuration + 1) * 1.5));
  return Math.round(scaled * 1000);
}

// ============================================================================
// 标签与判断
// ============================================================================

export function statusLabel(order: Order): string {
  const item = STATUS_FLOWS[order.flow].find((s) => s.status === order.status);
  return item?.label ?? order.status;
}

export function isCompleted(order: Order): boolean {
  return order.status === 'delivered' || order.status === 'activated' || order.status === 'completed';
}

export function isCancelled(order: Order): boolean {
  return order.cancelled === true || order.status === 'cancelled';
}

// 不同流可联系的 AI 角色。
export function orderContactRoles(order: Order): RoleType[] {
  switch (order.flow) {
    case 'takeout':
      return ['merchant', 'rider'];
    case 'express':
      return ['customer_service', 'courier'];
    case 'service':
      // local_service 类目额外有健身顾问
      return order.type === 'local_service' ? ['customer_service', 'fitness_consultant'] : ['customer_service'];
  }
}

// ============================================================================
// 地图点（文档 7）
// ============================================================================

// 外卖地图：商家、骑手、用户三个 marker，骑手随状态移动。
export function buildTakeoutMapPoints(order: Order): MapPoint[] {
  const idx = getStatusIndex(order);
  // 骑手位置：状态越靠后，越靠近用户
  const riderProgress = Math.min(1, Math.max(0, (idx - 2) / 4)); // 从 rider_assigned 开始
  const riderX = 20 + riderProgress * 50;
  const riderY = 70 - riderProgress * 30;
  return [
    { id: 'store', label: '商家', x: 20, y: 70, type: 'store' },
    { id: 'rider', label: '骑手', x: riderX, y: riderY, type: 'rider' },
    { id: 'user', label: '你的位置', x: 80, y: 30, type: 'user' },
  ];
}

// 骑手姓名（确定性，根据订单 id）。
export function pickRiderName(order: Order): string {
  let h = 0;
  for (let i = 0; i < order.id.length; i++) h = (h * 31 + order.id.charCodeAt(i)) >>> 0;
  return RIDER_NAMES[h % RIDER_NAMES.length];
}

// 骑手距离（随状态递减）。
export function pickRiderDistance(order: Order): string {
  const idx = getStatusIndex(order);
  const distances = ['2.8km', '2.4km', '1.9km', '1.2km', '0.6km', '0.2km'];
  return distances[Math.min(idx, distances.length - 1)];
}

// 快递地图：发货仓 → 中转 → 本地站 → 快递员 → 收货。
export function buildExpressMapPoints(order: Order): MapPoint[] {
  const idx = getStatusIndex(order);
  // 当前活跃节点
  const activeIdx = Math.min(idx, EXPRESS_NODES.length - 1);
  return EXPRESS_NODES.map((node, i) => ({
    id: node.key,
    label: node.label,
    x: 15 + i * 17,
    y: 50 + (i % 2 === 0 ? -15 : 15),
    type: i === activeIdx ? 'courier' : (i < activeIdx ? 'station' : 'warehouse'),
  }));
}

// 快递当前节点描述。
export function expressCurrentNodeLabel(order: Order): string {
  const idx = getStatusIndex(order);
  const nodeIdx = Math.min(idx, EXPRESS_NODES.length - 1);
  return EXPRESS_NODES[nodeIdx].label;
}

export function expressCurrentNodeDescription(order: Order): string {
  const idx = getStatusIndex(order);
  const nodeIdx = Math.min(idx, EXPRESS_NODES.length - 1);
  return EXPRESS_NODES[nodeIdx].description;
}
