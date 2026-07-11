import { describe, expect, it } from 'vitest';
import type { AIConfig } from '../../types';
import { getAIProvider, testCurrentConnection } from './AIProvider';

const mockConfig: AIConfig = {
  mode: 'mock',
  baseUrl: '',
  model: '',
  apiKey: '',
  maxTokens: 1000,
  temperature: 0.7,
};

const longcatConfig: AIConfig = {
  mode: 'longcat',
  baseUrl: 'https://api.longcat.chat/openai/v1',
  model: 'LongCat-2.0',
  apiKey: '',
  maxTokens: 1000,
  temperature: 0.7,
};

describe('AIProvider — getAIProvider 工厂', () => {
  it('mock 模式返回具备两个生成方法的对象', () => {
    const p = getAIProvider(mockConfig);
    expect(typeof p.generateAgentReply).toBe('function');
    expect(typeof p.generateStatusMessage).toBe('function');
  });

  it('longcat 模式返回带 testConnection 的对象', () => {
    const p = getAIProvider(longcatConfig);
    expect(typeof p.generateAgentReply).toBe('function');
    expect(typeof p.testConnection).toBe('function');
  });

  it('custom 模式缺 baseUrl/apiKey 时回退 mock（仍可生成回复）', async () => {
    const p = getAIProvider({ ...mockConfig, mode: 'custom', baseUrl: '', apiKey: '' });
    const reply = await p.generateAgentReply({
      roleType: 'merchant',
      userMessage: '你好',
      conversationHistory: [],
    });
    expect(typeof reply).toBe('string');
    expect(reply.length).toBeGreaterThan(0);
  });

  it('custom 模式有 baseUrl+apiKey 返回带 testConnection 的对象', () => {
    const p = getAIProvider({
      ...mockConfig,
      mode: 'custom',
      baseUrl: 'http://localhost:1234/v1',
      apiKey: 'sk-test',
    });
    expect(typeof p.testConnection).toBe('function');
  });
});

describe('AIProvider — testCurrentConnection（不联网分支）', () => {
  it('mock 模式 ok=true', async () => {
    const r = await testCurrentConnection(mockConfig);
    expect(r.ok).toBe(true);
  });

  it('custom 模式缺 key ok=false', async () => {
    const r = await testCurrentConnection({ ...mockConfig, mode: 'custom', baseUrl: '', apiKey: '' });
    expect(r.ok).toBe(false);
  });

  it('longcat 模式返回对象（不校验 ok 值，因可能尝试联网）', async () => {
    const r = await testCurrentConnection(longcatConfig);
    expect(typeof r.ok).toBe('boolean');
    expect(typeof r.message).toBe('string');
  });
});
