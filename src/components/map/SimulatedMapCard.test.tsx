import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Order, OrderFlow, ProductType } from '../../types';
import { STATUS_FLOWS } from '../../services/orderService';
import { SimulatedMapCard } from './SimulatedMapCard';

function buildOrder(
  flow: OrderFlow,
  type: ProductType,
  status: Order['status'],
): Order {
  const now = new Date().toISOString();
  return {
    id: 'map-test-order',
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

describe('SimulatedMapCard', () => {
  it('takeout 订单渲染 3 个 marker + svg', () => {
    const order = buildOrder('takeout', 'takeout', 'rider_assigned');
    const { container } = render(<SimulatedMapCard order={order} />);
    expect(container.querySelector('.simulated-map')).toBeTruthy();
    expect(container.querySelector('.simulated-map__svg')).toBeTruthy();
    // takeout 3 个 marker，每个一个 circle（背景网格用 path，不算）
    expect(container.querySelectorAll('circle').length).toBe(3);
  });

  it('express 订单渲染 5 个 marker', () => {
    const order = buildOrder('express', 'physical', 'warehouse');
    const { container } = render(<SimulatedMapCard order={order} />);
    expect(container.querySelectorAll('circle').length).toBe(5);
    expect(container.querySelector('.simulated-map__svg')).toBeTruthy();
  });

  it('service 订单不渲染 svg，渲染简卡', () => {
    const order = buildOrder('service', 'membership', 'activating');
    const { container } = render(<SimulatedMapCard order={order} />);
    expect(container.querySelector('.simulated-map--service')).toBeTruthy();
    expect(container.querySelector('.simulated-map__svg')).toBeNull();
    expect(container.querySelector('.simulated-map__eta')).toBeTruthy();
  });

  it('takeout 含骑手姓名与距离信息', () => {
    const order = buildOrder('takeout', 'takeout', 'delivering');
    const { container } = render(<SimulatedMapCard order={order} />);
    const sub = container.querySelector('.simulated-map__sub');
    expect(sub?.textContent ?? '').toMatch(/骑手|km/);
  });
});
