import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartProvider } from '../store/cartStore';
import { SettingsProvider } from '../store/settingsStore';
import { StatsProvider } from '../store/statsStore';
import { OrderProvider } from '../store/orderStore';
import HomePage from '../pages/HomePage';
import SettingsPage from '../pages/SettingsPage';
import CheckoutPage from '../pages/CheckoutPage';
import OrdersPage from '../pages/OrdersPage';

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

describe('pages — HomePage', () => {
  it('含 Powered by TRAE', () => {
    render(
      <AllProviders>
        <HomePage />
      </AllProviders>,
    );
    expect(screen.getByText('Powered by TRAE')).toBeInTheDocument();
  });
});

describe('pages — SettingsPage', () => {
  it('含 LongCat-2.0 模型标识', () => {
    render(
      <AllProviders>
        <SettingsPage />
      </AllProviders>,
    );
    // LongCat-2.0 在多处出现（模式说明 + 默认模型说明），用 getAllByText
    expect(screen.getAllByText(/LongCat-2.0/).length).toBeGreaterThan(0);
  });

  it('含测试连接按钮', () => {
    render(
      <AllProviders>
        <SettingsPage />
      </AllProviders>,
    );
    expect(screen.getByRole('button', { name: /测试连接/ })).toBeInTheDocument();
  });
});

describe('pages — CheckoutPage', () => {
  it('含模拟体验边界提示', () => {
    // 预置一个购物车条目，让结算页渲染完整摘要
    window.localStorage.setItem(
      'GUOYIN_V2_CART',
      JSON.stringify([
        {
          productId: 'milk_tea_taro_bobo',
          quantity: 1,
          selectedSpecs: { sweetness: 'seven', ice: 'less', size: 'large' },
        },
      ]),
    );
    render(
      <AllProviders>
        <CheckoutPage />
      </AllProviders>,
    );
    expect(screen.getAllByText(/模拟体验/).length).toBeGreaterThan(0);
  });
});

describe('pages — OrdersPage', () => {
  it('含全部 tab', () => {
    render(
      <AllProviders>
        <OrdersPage />
      </AllProviders>,
    );
    expect(screen.getByText('全部')).toBeInTheDocument();
  });
});
