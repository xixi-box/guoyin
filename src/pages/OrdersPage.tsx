import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { useOrders } from '../store/orderStore';
import { isCancelled, isCompleted } from '../services/orderService';
import type { Order } from '../types';

type TabKey = 'all' | 'pending' | 'done' | 'cancelled' | 'afterSales';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待送达' },
  { key: 'done', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
  { key: 'afterSales', label: '售后复盘' },
];

export default function OrdersPage() {
  const { orders } = useOrders();
  const [tab, setTab] = useState<TabKey>('all');

  const filtered = useMemo(() => {
    const filter = (o: Order): boolean => {
      switch (tab) {
        case 'pending':
          return !isCompleted(o) && !isCancelled(o);
        case 'done':
          return isCompleted(o);
        case 'cancelled':
          return isCancelled(o);
        case 'afterSales':
          return isCompleted(o);
        default:
          return true;
      }
    };
    return orders.filter(filter);
  }, [orders, tab]);

  return (
    <div>
      <PageHeader title="我的订单" subtitle={`${orders.length} 个订单`} showBack={false} />
      <div className="orders-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`orders-tabs__tab${tab === t.key ? ' orders-tabs__tab--active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="page">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">📭</div>
            <p>该分类下还没有订单记录。</p>
            <Link to="/" className="btn btn--primary mt">去逛逛</Link>
          </div>
        ) : (
          <div className="order-list">
            {filtered.map((order) => (
              <Link key={order.id} to={`/order/${order.id}`} className="order-card-link">
                <OrderSummaryCard order={order} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
