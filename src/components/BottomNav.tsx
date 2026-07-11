import { Home, ClipboardList, Settings, ShoppingCart, LayoutGrid } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../store/cartStore';

// V2 底部导航 5 Tab：首页 / 分类 / 购物车 / 订单 / 我的（开发文档 3.1）。
const tabs = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/category/takeout', label: '分类', icon: LayoutGrid, end: false },
  { to: '/cart', label: '购物车', icon: ShoppingCart, end: false },
  { to: '/orders', label: '订单', icon: ClipboardList, end: false },
  { to: '/profile', label: '我的', icon: Settings, end: false },
];

export function BottomNav() {
  const { count } = useCart();
  return (
    <nav className="bottom-nav">
      {tabs.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottom-nav__tab">
          {({ isActive }) => (
            <span className="bottom-nav__tab-inner" style={{ position: 'relative' }}>
              <Icon size={22} color={isActive ? 'var(--primary)' : 'var(--text-sub)'} />
              {label === '购物车' && count > 0 && (
                <span className="bottom-nav__badge">{count}</span>
              )}
              <span style={{ color: isActive ? 'var(--primary)' : 'var(--text-sub)' }}>{label}</span>
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
