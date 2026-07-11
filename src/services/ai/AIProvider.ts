// V2 AI Provider 工厂。
// 优先级：longcat > custom > mock（文档 8.5）。
// - longcat：默认模型 LongCat-2.0，预设 baseUrl，apiKey 可选
// - custom：用户填写完整 baseUrl/model/apiKey
// - mock：本地模拟，无 API Key 也能完整演示

import type { AIConfig, AIProvider, GenerateAgentReplyParams, Order, OrderStatus } from '../../types';
import { mockGenerateAgentReply, mockGenerateStatusMessage } from './mockProvider';
import { createCustomProvider } from './customProvider';
import { createLongCatProvider } from './longcatProvider';

// ============================================================================
// Mock Provider（实现 AIProvider 接口）
// ============================================================================

const mockProvider: AIProvider = {
  async generateAgentReply(params: GenerateAgentReplyParams): Promise<string> {
    return mockGenerateAgentReply(params);
  },
  async generateStatusMessage(params: { roleType: GenerateAgentReplyParams['roleType']; order: Order; status: OrderStatus }): Promise<string> {
    return mockGenerateStatusMessage(params);
  },
};

// ============================================================================
// 工厂
// ============================================================================

export function getAIProvider(config: AIConfig): AIProvider {
  if (config.mode === 'longcat') {
    const provider = createLongCatProvider(config);
    return {
      generateAgentReply: (p) => provider.generateAgentReply(p),
      generateStatusMessage: (p) => provider.generateStatusMessage(p),
      testConnection: () => provider.testConnection(),
    };
  }
  if (config.mode === 'custom') {
    // custom 模式需要 baseUrl 与 apiKey（model 可默认）
    if (!config.baseUrl || !config.apiKey) {
      return mockProvider;
    }
    const provider = createCustomProvider(config);
    return {
      generateAgentReply: (p) => provider.generateAgentReply(p),
      generateStatusMessage: (p) => provider.generateStatusMessage(p),
      testConnection: () => provider.testConnection(),
    };
  }
  // mock 或未知
  return mockProvider;
}

// 测试当前配置的连接（供设置页直接调用，不需要构造完整 provider）。
export async function testCurrentConnection(config: AIConfig): Promise<{ ok: boolean; message: string }> {
  if (config.mode === 'mock') {
    return { ok: true, message: 'Mock 模式无需测试，开箱即用。' };
  }
  if (config.mode === 'longcat') {
    const provider = createLongCatProvider(config);
    return provider.testConnection();
  }
  if (config.mode === 'custom') {
    if (!config.baseUrl || !config.apiKey) {
      return { ok: false, message: '连接失败：Base URL 或 API Key 未填写' };
    }
    const provider = createCustomProvider(config);
    return provider.testConnection();
  }
  return { ok: false, message: '未知模式' };
}
