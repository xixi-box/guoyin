import { describe, expect, it } from 'vitest';
import type { AgentMessage, Order, OrderStatus } from '../../types';
import { getProduct } from '../../data/productGenerator';
import { BOUNDARY_REPLY } from './prompts';
import { mockGenerateAgentReply, mockGenerateStatusMessage } from './mockProvider';

const emptyHistory: AgentMessage[] = [];

function buildOrder(status: OrderStatus): Order {
  const now = new Date().toISOString();
  return {
    id: 'mock-order',
    flow: 'takeout',
    type: 'takeout',
    storeId: 'cloud-milk-tea',
    storeName: '云鲸奶茶',
    items: [],
    totalPrice: 36,
    status,
    note: '',
    address: '测试地址',
    createdAt: now,
    updatedAt: now,
    timeline: [],
    messages: [],
    etaText: '',
  };
}

describe('mockProvider — 商家回复', () => {
  it('结合商品上下文回复', async () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    const reply = await mockGenerateAgentReply({
      roleType: 'merchant',
      product: phone,
      userMessage: '这个手机有几种颜色',
      conversationHistory: emptyHistory,
    });
    expect(typeof reply).toBe('string');
    expect(reply.length).toBeGreaterThan(0);
  });

  it('回复不含「虚拟」「假的」「快乐生成中」', async () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    const reply = await mockGenerateAgentReply({
      roleType: 'merchant',
      product: phone,
      userMessage: '这个手机怎么样',
      conversationHistory: emptyHistory,
    });
    expect(reply).not.toMatch(/虚拟|假的|快乐生成中/);
  });
});

describe('mockProvider — 边界问题', () => {
  it('退款问题返回边界说明', async () => {
    const reply = await mockGenerateAgentReply({
      roleType: 'merchant',
      userMessage: '这是真退款吗',
      conversationHistory: emptyHistory,
    });
    expect(reply).toBe(BOUNDARY_REPLY);
  });

  it('支付/真实相关问题返回边界说明', async () => {
    const reply = await mockGenerateAgentReply({
      roleType: 'customer_service',
      userMessage: '会真实扣钱吗',
      conversationHistory: emptyHistory,
    });
    expect(reply).toBe(BOUNDARY_REPLY);
  });
});

describe('mockProvider — 骑手回复结合订单', () => {
  it('骑手回复含距离或送达信息', async () => {
    const reply = await mockGenerateAgentReply({
      roleType: 'rider',
      order: buildOrder('delivering'),
      userMessage: '到哪了',
      conversationHistory: emptyHistory,
    });
    expect(reply.length).toBeGreaterThan(0);
    // 回复应包含距离单位 km 或「送达」字样
    expect(reply).toMatch(/km|送达|分钟/);
  });
});

describe('mockProvider — 状态消息', () => {
  it('mockGenerateStatusMessage 返回含状态标签的非空字符串', async () => {
    const order = buildOrder('preparing');
    const msg = await mockGenerateStatusMessage({ order, status: 'preparing' });
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    expect(msg).toContain('餐品制作中');
  });
});
