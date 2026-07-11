import { beforeEach, describe, expect, it } from 'vitest';
import type { Order, OrderFlow, ProductType } from '../types';
import {
  STATUS_FLOWS,
  __resetDemoModeCacheForTests,
  advanceOrder,
  buildExpressMapPoints,
  buildTakeoutMapPoints,
  canAdvance,
  computeETA,
  expressCurrentNodeLabel,
  isCancelled,
  isCompleted,
  isDemoMode,
  nextAdvanceDelayMs,
  pickFlowByProductType,
  pickRiderName,
  statusLabel,
} from './orderService';

// 构造最小合法 Order，便于测试。
function buildOrder(flow: OrderFlow, type: ProductType, status: Order['status']): Order {
  const now = new Date().toISOString();
  return {
    id: 'test-order-1',
    flow,
    type,
    storeId: 'store-1',
    storeName: '测试店铺',
    items: [],
    totalPrice: 30,
    status,
    note: '',
    address: '测试地址',
    createdAt: now,
    updatedAt: now,
    timeline: [{ status, label: STATUS_FLOWS[flow][0].label, time: now }],
    messages: [],
    etaText: '',
  };
}

beforeEach(() => {
  __resetDemoModeCacheForTests();
});

describe('orderService — 状态流定义', () => {
  it('takeout 流 8 状态，durationMin 累计约 41', () => {
    expect(STATUS_FLOWS.takeout.length).toBe(8);
    const total = STATUS_FLOWS.takeout.reduce((s, i) => s + (i.durationMin ?? 0), 0);
    expect(total).toBe(41);
  });

  it('express 流 8 状态，durationHour 累计约 32.2', () => {
    expect(STATUS_FLOWS.express.length).toBe(8);
    const total = STATUS_FLOWS.express.reduce((s, i) => s + (i.durationHour ?? 0), 0);
    expect(total).toBeCloseTo(32.2, 1);
  });

  it('service 流 4 状态', () => {
    expect(STATUS_FLOWS.service.length).toBe(4);
  });
});

describe('orderService — pickFlowByProductType', () => {
  it('takeout → takeout', () => {
    expect(pickFlowByProductType('takeout')).toBe('takeout');
  });
  it('physical → express', () => {
    expect(pickFlowByProductType('physical')).toBe('express');
  });
  it('local_service / membership / travel → service', () => {
    expect(pickFlowByProductType('local_service')).toBe('service');
    expect(pickFlowByProductType('membership')).toBe('service');
    expect(pickFlowByProductType('travel')).toBe('service');
    expect(pickFlowByProductType('digital_service')).toBe('service');
  });
});

describe('orderService — computeETA', () => {
  it('takeout 初始订单返回分钟送达', () => {
    const order = buildOrder('takeout', 'takeout', STATUS_FLOWS.takeout[0].status);
    const eta = computeETA(order);
    expect(eta).toContain('分钟送达');
  });

  it('takeout delivered 返回订单已送达', () => {
    const order = buildOrder('takeout', 'takeout', 'delivered');
    expect(computeETA(order)).toBe('订单已送达');
  });

  it('express delivered 返回订单已签收', () => {
    const order = buildOrder('express', 'physical', 'delivered');
    expect(computeETA(order)).toBe('订单已签收');
  });

  it('service activated 返回权益已生效', () => {
    const order = buildOrder('service', 'membership', 'activated');
    expect(computeETA(order)).toBe('权益已生效');
  });
});

describe('orderService — advanceOrder', () => {
  it('推进后 status 变化且 timeline/messages 各 +1', () => {
    const order = buildOrder('takeout', 'takeout', STATUS_FLOWS.takeout[0].status);
    const next = advanceOrder(order);
    expect(next.status).not.toBe(order.status);
    expect(next.timeline.length).toBe(order.timeline.length + 1);
    expect(next.messages.length).toBe(order.messages.length + 1);
  });

  it('终态不可推进', () => {
    const delivered = buildOrder('takeout', 'takeout', 'delivered');
    expect(advanceOrder(delivered)).toBe(delivered);
  });
});

describe('orderService — 推进延迟与演示模式', () => {
  it('isDemoMode 默认 false（jsdom 无 ?demo=1）', () => {
    expect(isDemoMode()).toBe(false);
  });

  it('nextAdvanceDelayMs 在默认 5-15s 区间', () => {
    const order = buildOrder('takeout', 'takeout', STATUS_FLOWS.takeout[0].status);
    const delay = nextAdvanceDelayMs(order);
    expect(delay).toBeGreaterThanOrEqual(5000);
    expect(delay).toBeLessThanOrEqual(15000);
  });

  it('终态 nextAdvanceDelayMs 返回 0', () => {
    const order = buildOrder('takeout', 'takeout', 'delivered');
    expect(nextAdvanceDelayMs(order)).toBe(0);
  });
});

describe('orderService — 判断与标签', () => {
  it('canAdvance 终态返回 false，初始返回 true', () => {
    expect(canAdvance(buildOrder('takeout', 'takeout', 'delivered'))).toBe(false);
    expect(canAdvance(buildOrder('service', 'membership', 'activated'))).toBe(false);
    expect(canAdvance(buildOrder('takeout', 'takeout', STATUS_FLOWS.takeout[0].status))).toBe(true);
  });

  it('isCompleted / isCancelled', () => {
    expect(isCompleted(buildOrder('takeout', 'takeout', 'delivered'))).toBe(true);
    expect(isCompleted(buildOrder('service', 'membership', 'activated'))).toBe(true);
    expect(isCompleted(buildOrder('takeout', 'takeout', 'preparing'))).toBe(false);
    const cancelled = { ...buildOrder('takeout', 'takeout', 'submitted'), cancelled: true };
    expect(isCancelled(cancelled)).toBe(true);
  });

  it('statusLabel 返回中文标签', () => {
    expect(statusLabel(buildOrder('takeout', 'takeout', 'preparing'))).toBe('餐品制作中');
  });
});

describe('orderService — 地图点', () => {
  it('buildTakeoutMapPoints 返回 3 个 marker', () => {
    const order = buildOrder('takeout', 'takeout', 'rider_assigned');
    const points = buildTakeoutMapPoints(order);
    expect(points.length).toBe(3);
    expect(points.map((p) => p.id)).toEqual(expect.arrayContaining(['store', 'rider', 'user']));
  });

  it('buildExpressMapPoints 返回 5 个节点', () => {
    const order = buildOrder('express', 'physical', 'warehouse');
    const points = buildExpressMapPoints(order);
    expect(points.length).toBe(5);
  });

  it('pickRiderName 返回非空字符串', () => {
    const order = buildOrder('takeout', 'takeout', 'delivering');
    expect(pickRiderName(order).length).toBeGreaterThan(0);
  });

  it('expressCurrentNodeLabel 返回非空字符串', () => {
    const order = buildOrder('express', 'physical', 'linehaul');
    expect(expressCurrentNodeLabel(order).length).toBeGreaterThan(0);
  });
});
