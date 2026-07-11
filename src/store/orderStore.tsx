import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Order, OrderItem, ProductType } from '../types';
import { STORAGE_KEYS, loadJSON, saveJSON } from '../services/storageService';
import { makeId, makeOrderId } from '../utils/id';
import {
  advanceOrder,
  buildStatusMessage,
  canAdvance,
  computeETA,
  nextAdvanceDelayMs,
  pickFlowByProductType,
  STATUS_FLOWS,
} from '../services/orderService';
import { useStats } from './statsStore';

interface CreateOrderInput {
  productType: ProductType;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  totalPrice: number;
  note: string;
  address: string;
  // 沉浸式统计（可选）：由调用方在有完整 Product 上下文时计算后传入，
  // createOrder 内单点计数，覆盖 checkout + reorder，replaceOrder 不触发。
  savings?: number;
  caloriesAvoided?: number;
  paymentMethod?: string;
}

interface OrderContextValue {
  orders: Order[];
  getOrder: (orderId: string) => Order | undefined;
  createOrder: (input: CreateOrderInput) => Order;
  replaceOrder: (order: Order) => void;
  reorder: (orderId: string) => Order | undefined;
  clearOrders: () => void;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => loadJSON(STORAGE_KEYS.orders, []));
  const { recordOrder } = useStats();

  useEffect(() => {
    saveJSON(STORAGE_KEYS.orders, orders);
  }, [orders]);

  const getOrder = useCallback(
    (orderId: string) => orders.find((o) => o.id === orderId),
    [orders],
  );

  const createOrder = useCallback((input: CreateOrderInput): Order => {
    const now = new Date().toISOString();
    const flow = pickFlowByProductType(input.productType);
    const firstStatus = STATUS_FLOWS[flow][0];
    const firstMessage = buildStatusMessage(flow, firstStatus.status);
    const order: Order = {
      id: makeOrderId(),
      flow,
      type: input.productType,
      storeId: input.storeId,
      storeName: input.storeName,
      items: input.items,
      totalPrice: input.totalPrice,
      status: firstStatus.status,
      note: input.note,
      address: input.address,
      createdAt: now,
      updatedAt: now,
      timeline: [{ status: firstStatus.status, label: firstStatus.label, time: now }],
      messages: [{ ...firstMessage, id: makeId('msg'), createdAt: now }],
      etaText: computeETA({
        id: '',
        flow,
        type: input.productType,
        storeId: '',
        storeName: '',
        items: [],
        totalPrice: 0,
        status: firstStatus.status,
        note: '',
        address: '',
        createdAt: now,
        updatedAt: now,
        timeline: [],
        messages: [],
        etaText: '',
      }),
    };
    setOrders((prev) => [order, ...prev]);
    // 沉浸式统计单点计数（savings/calories 由调用方算好传入）
    if (input.savings !== undefined || input.caloriesAvoided !== undefined) {
      recordOrder(input.savings ?? 0, input.caloriesAvoided ?? 0);
    }
    return order;
  }, [recordOrder]);

  const replaceOrder = useCallback((order: Order) => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
  }, []);

  const reorder = useCallback(
    (orderId: string): Order | undefined => {
      const source = orders.find((o) => o.id === orderId);
      if (!source) return undefined;
      return createOrder({
        productType: source.type,
        storeId: source.storeId,
        storeName: source.storeName,
        items: source.items,
        totalPrice: source.totalPrice,
        note: source.note,
        address: source.address,
      });
    },
    [orders, createOrder],
  );

  const clearOrders = useCallback(() => setOrders([]), []);

  const value = useMemo<OrderContextValue>(
    () => ({ orders, getOrder, createOrder, replaceOrder, reorder, clearOrders }),
    [orders, getOrder, createOrder, replaceOrder, reorder, clearOrders],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders(): OrderContextValue {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders 必须在 OrderProvider 内使用');
  return ctx;
}

// 订单自动推进订阅：按 nextAdvanceDelayMs 链式 setTimeout 推进订单状态。
// 调用方传入 get当前 order + onAdvance 回调，返回取消函数。
// 典型用法：OrderPage 在 useEffect 内调用，依赖 order 变化重新订阅。
export function scheduleAutoAdvance(
  order: Order,
  onAdvance: (next: Order) => void,
): () => void {
  if (!canAdvance(order)) return () => {};
  const delay = nextAdvanceDelayMs(order);
  const timer = window.setTimeout(() => {
    onAdvance(advanceOrder(order));
  }, delay);
  return () => window.clearTimeout(timer);
}
