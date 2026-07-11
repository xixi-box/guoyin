import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { getProduct } from '../data/productGenerator';
import {
  CartProvider,
  cartLineId,
  computeUnitPrice,
  specKey,
  specLabel,
  useCart,
} from './cartStore';

function wrapper({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}

// CartProvider 在挂载时从 localStorage 读取历史购物车，需每个用例前清空，避免跨用例污染。
beforeEach(() => {
  window.localStorage.clear();
});

describe('cartStore — computeUnitPrice', () => {
  it('基础价 + priceDelta 累加（手机 12_256 + none = 6999）', () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    expect(computeUnitPrice(phone, { color: 'black', storage: '12_256', service: 'none' })).toBe(6999);
  });

  it('16_512 + screen = 8098', () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    expect(computeUnitPrice(phone, { storage: '16_512', service: 'screen' })).toBe(8098);
  });

  it('16_1t + care = 9298', () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    expect(computeUnitPrice(phone, { storage: '16_1t', service: 'care' })).toBe(9298);
  });

  it('奶茶 large = 21', () => {
    const tea = getProduct('milk_tea_taro_bobo')!;
    expect(computeUnitPrice(tea, { sweetness: 'seven', ice: 'less', size: 'large' })).toBe(21);
  });
});

describe('cartStore — specKey / specLabel / cartLineId', () => {
  it('specKey 按 key 排序稳定', () => {
    expect(specKey({ b: '2', a: '1' })).toBe(specKey({ a: '1', b: '2' }));
  });

  it('specLabel 用 / 连接选中 value 的 label', () => {
    const tea = getProduct('milk_tea_taro_bobo')!;
    const label = specLabel(tea, { sweetness: 'seven', ice: 'less', size: 'large' });
    expect(label).toBe('七分糖 / 少冰 / 大杯');
  });

  it('cartLineId 同商品同规格相同，不同规格不同', () => {
    const id1 = cartLineId('p1', { color: 'black' });
    const id2 = cartLineId('p1', { color: 'black' });
    const id3 = cartLineId('p1', { color: 'silver' });
    expect(id1).toBe(id2);
    expect(id1).not.toBe(id3);
  });
});

describe('cartStore — addItem 行为', () => {
  it('加入购物车后 items 长度为 1，同规格合并数量，不同规格新增行', () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(phone, { storage: '16_512', service: 'none' });
    });
    expect(result.current.items.length).toBe(1);
    expect(result.current.count).toBe(1);

    act(() => {
      result.current.addItem(phone, { storage: '16_512', service: 'none' });
    });
    expect(result.current.items.length).toBe(1);
    expect(result.current.items[0].quantity).toBe(2);

    act(() => {
      result.current.addItem(phone, { storage: '16_1t', service: 'care' });
    });
    expect(result.current.items.length).toBe(2);
    expect(result.current.count).toBe(3);
  });

  it('updateQuantity / removeItem / clear', () => {
    const phone = getProduct('phone_qingtian_18_pro_max')!;
    const { result } = renderHook(() => useCart(), { wrapper });
    const specs = { storage: '16_512', service: 'none' };

    act(() => {
      result.current.addItem(phone, specs);
      result.current.addItem(phone, specs);
    });
    act(() => {
      result.current.updateQuantity(phone.id, specs, 5);
    });
    expect(result.current.items[0].quantity).toBe(5);

    act(() => {
      result.current.removeItem(phone.id, specs);
    });
    expect(result.current.items.length).toBe(0);

    act(() => {
      result.current.addItem(phone, specs);
      result.current.clear();
    });
    expect(result.current.items.length).toBe(0);
  });
});
