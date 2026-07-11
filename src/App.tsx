import { Route, Routes } from 'react-router-dom';
import { CartProvider } from './store/cartStore';
import { OrderProvider } from './store/orderStore';
import { SettingsProvider } from './store/settingsStore';
import { StatsProvider } from './store/statsStore';
import { AppShell } from './components/AppShell';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import StorePage from './pages/StorePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderPage from './pages/OrderPage';
import OrdersPage from './pages/OrdersPage';
import SettingsPage from './pages/SettingsPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <SettingsProvider>
      <StatsProvider>
        <CartProvider>
          <OrderProvider>
            <AppShell>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/category/:categoryId" element={<CategoryPage />} />
              <Route path="/store/:storeId" element={<StorePage />} />
              <Route path="/product/:productId" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order/:orderId" element={<OrderPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </AppShell>
          </OrderProvider>
        </CartProvider>
      </StatsProvider>
    </SettingsProvider>
  );
}
