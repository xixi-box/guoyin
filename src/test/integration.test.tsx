import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartProvider } from '../store/cartStore';
import { SettingsProvider } from '../store/settingsStore';
import { StatsProvider } from '../store/statsStore';
import { OrderProvider } from '../store/orderStore';
import HomePage from '../pages/HomePage';
import ProductPage from '../pages/ProductPage';

function AllProviders({
  children,
  initial = ['/'],
}: {
  children: ReactNode;
  initial?: string[];
}) {
  return (
    <SettingsProvider>
      <StatsProvider>
        <CartProvider>
          <OrderProvider>
            <MemoryRouter initialEntries={initial}>{children}</MemoryRouter>
          </OrderProvider>
        </CartProvider>
      </StatsProvider>
    </SettingsProvider>
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('集成：HomePage', () => {
  it('含 Powered by TRAE + 15 频道 + 商品瀑布流', () => {
    render(
      <AllProviders>
        <HomePage />
      </AllProviders>,
    );
    expect(screen.getByText('Powered by TRAE')).toBeInTheDocument();
    expect(screen.getByText('过瘾商城')).toBeInTheDocument();
    // 频道宫格 + 至少一个商品瀑布流
    expect(document.querySelectorAll('.category-grid__item').length).toBe(15);
    expect(document.querySelectorAll('.product-waterfall').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.product-card').length).toBeGreaterThan(0);
  });
});

describe('集成：ProductPage 选规格加购', () => {
  it('选 3 组规格后加入购物车，localStorage 写入 cart', async () => {
    const user = userEvent.setup();
    render(
      <AllProviders initial={['/product/milk_tea_taro_bobo']}>
        <Routes>
          <Route path="/product/:productId" element={<ProductPage />} />
        </Routes>
      </AllProviders>,
    );

    // 等商品标题渲染（页头与详情名同为 h1，存在重复文本，故用 findAllByText）
    expect((await screen.findAllByText('芋泥波波奶茶')).length).toBeGreaterThan(0);

    // 选甜度 / 冰量 / 规格
    await user.click(screen.getByText(/七分糖/));
    await user.click(screen.getByText(/少冰/));
    await user.click(screen.getByText(/大杯/));

    // 加入购物车
    await user.click(screen.getByRole('button', { name: /加入购物车/ }));

    const raw = window.localStorage.getItem('GUOYIN_V2_CART');
    expect(raw).toBeTruthy();
    const cart = JSON.parse(raw as string);
    expect(cart.length).toBe(1);
    expect(cart[0].productId).toBe('milk_tea_taro_bobo');
    expect(cart[0].quantity).toBe(1);
    expect(cart[0].selectedSpecs.size).toBe('large');
  });
});
