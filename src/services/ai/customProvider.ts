// V2 Custom AI Provider（OpenAI-compatible）。
// 直接在浏览器 fetch（文档 8.4 允许纯前端模式）。
// 失败时 fallback 到 mock，并附上提示前缀。

import type {
  AIConfig,
  GenerateAgentReplyParams,
  Order,
  OrderStatus,
} from '../../types';
import { buildSystemPrompt } from './prompts';
import { mockGenerateAgentReply, mockGenerateStatusMessage } from './mockProvider';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function buildMessages(params: GenerateAgentReplyParams): ChatMessage[] {
  const system = buildSystemPrompt(params.roleType);
  const ctxParts: string[] = [];
  if (params.store) ctxParts.push(`店铺：${params.store.name}`);
  if (params.product) {
    ctxParts.push(`商品：${params.product.title}`);
    if (params.product.brand) ctxParts.push(`品牌：${params.product.brand}`);
    ctxParts.push(`价格：¥${params.product.price.toFixed(2)}`);
    if (params.product.couponText) ctxParts.push(`优惠：${params.product.couponText}`);
    if (params.product.specs.length > 0) {
      ctxParts.push(`规格：${params.product.specs.map((s) => `${s.name}(${s.values.map((v) => v.label).join('/')})`).join('；')}`);
    }
  }
  if (params.order) {
    ctxParts.push(`订单状态：${params.order.status}`);
    ctxParts.push(`预计送达：${params.order.etaText}`);
  }
  const ctx = ctxParts.length > 0 ? `\n\n当前业务上下文：\n${ctxParts.join('\n')}` : '';

  const messages: ChatMessage[] = [
    { role: 'system', content: system + ctx },
  ];
  // 历史消息
  for (const m of params.conversationHistory.slice(-6)) {
    messages.push({ role: m.roleType === 'system' ? 'system' : 'assistant', content: m.content });
  }
  messages.push({ role: 'user', content: params.userMessage });
  return messages;
}

export interface CustomProvider {
  generateAgentReply(params: GenerateAgentReplyParams): Promise<string>;
  generateStatusMessage(params: { roleType: GenerateAgentReplyParams['roleType']; order: Order; status: OrderStatus }): Promise<string>;
  testConnection(): Promise<{ ok: boolean; message: string }>;
}

export function createCustomProvider(config: AIConfig): CustomProvider {
  const baseUrl = (config.baseUrl || '').replace(/\/$/, '');
  const model = config.model || 'gpt-3.5-turbo';
  const apiKey = config.apiKey || '';
  const maxTokens = config.maxTokens || 1000;
  const temperature = config.temperature ?? 0.7;

  async function callChat(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
    if (!baseUrl) throw new Error('Base URL 未配置');
    const url = `${baseUrl}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
      }),
      signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('返回内容为空');
    }
    return content.trim();
  }

  async function generateAgentReply(params: GenerateAgentReplyParams): Promise<string> {
    try {
      const messages = buildMessages(params);
      return await callChat(messages);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      const mockReply = await mockGenerateAgentReply(params);
      return `[当前 AI 接口暂不可用，已切换为模拟回复]\n${mockReply}\n\n（错误：${reason}）`;
    }
  }

  async function generateStatusMessage(params: {
    roleType: GenerateAgentReplyParams['roleType'];
    order: Order;
    status: OrderStatus;
  }): Promise<string> {
    // 状态消息优先用 mock（确定性、稳定）
    return mockGenerateStatusMessage(params);
  }

  async function testConnection(): Promise<{ ok: boolean; message: string }> {
    try {
      const content = await callChat([
        { role: 'user', content: '你是过瘾商城的 AI 连接测试助手。请只回复：连接成功。' },
      ]);
      if (content && content.length > 0) {
        return { ok: true, message: `连接成功：模型已返回响应。` };
      }
      return { ok: false, message: '连接失败：返回内容为空' };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      return { ok: false, message: `连接失败：${reason}` };
    }
  }

  return { generateAgentReply, generateStatusMessage, testConnection };
}

// 直接调用 custom provider 进行测试连接（供设置页使用）。
export async function testCustomConnection(config: AIConfig): Promise<{ ok: boolean; message: string }> {
  const provider = createCustomProvider(config);
  return provider.testConnection();
}
