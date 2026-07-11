import { describe, expect, it } from 'vitest';
import { formatPrice, sumTotal } from './money';
import { formatTime, relativeTime } from './time';
import { makeId, makeOrderId } from './id';

describe('money', () => {
  it('formatPrice 格式化为人民币两位小数', () => {
    expect(formatPrice(18)).toBe('¥18.00');
    expect(formatPrice(0)).toBe('¥0.00');
    expect(formatPrice(9.9)).toBe('¥9.90');
  });

  it('sumTotal 累加单价乘数量', () => {
    expect(sumTotal([{ unitPrice: 18, quantity: 2 }, { unitPrice: 5, quantity: 1 }])).toBe(41);
    expect(sumTotal([])).toBe(0);
  });
});

describe('time', () => {
  it('formatTime 输出 MM-DD HH:mm', () => {
    expect(formatTime('2026-07-03T09:05:00.000Z')).toMatch(/\d{2}-\d{2} \d{2}:\d{2}/);
  });

  it('relativeTime 返回相对描述', () => {
    const now = new Date('2026-07-03T12:00:00.000Z');
    expect(relativeTime('2026-07-03T11:58:00.000Z', now)).toBe('2 分钟前');
    expect(relativeTime('2026-07-03T12:00:00.000Z', now)).toBe('刚刚');
    expect(relativeTime('2026-07-03T10:00:00.000Z', now)).toBe('2 小时前');
  });
});

describe('id', () => {
  it('makeId 带 prefix 且唯一', () => {
    const a = makeId('msg');
    const b = makeId('msg');
    expect(a.startsWith('msg_')).toBe(true);
    expect(a).not.toBe(b);
  });

  it('makeOrderId 以 GY 开头且足够长', () => {
    const id = makeOrderId();
    expect(id.startsWith('GY')).toBe(true);
    expect(id.length).toBeGreaterThan(10);
  });
});
