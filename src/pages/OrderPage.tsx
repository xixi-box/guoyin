import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Home, RotateCcw, Phone } from 'lucide-react';
import type { RoleType } from '../types';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { OrderTimeline } from '../components/OrderTimeline';
import { AgentMessageList, roleAvatar } from '../components/AgentMessageList';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { SimulatedMapCard } from '../components/map/SimulatedMapCard';
import { AgentChatDrawer } from '../components/AgentChatDrawer';
import { useOrders } from '../store/orderStore';
import { useCountdown, formatCountdown } from '../hooks/useCountdown';
import {
  advanceOrder,
  canAdvance,
  isCompleted,
  nextAdvanceDelayMs,
  orderContactRoles,
  pickRiderDistance,
  pickRiderName,
  progressPercent,
  remainingMinutes,
  statusLabel,
  ROLE_NAMES,
} from '../services/orderService';

export default function OrderPage() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const { getOrder, replaceOrder, reorder } = useOrders();
  const order = getOrder(orderId);

  const [chatRole, setChatRole] = useState<{ roleType: RoleType; roleName: string } | null>(null);

  // 订单状态自动推进：按 nextAdvanceDelayMs 延迟推进到下一状态（开发文档 6.1）。
  // 默认 5-15s/状态；?demo=1 模式 2-3s/状态。UI 始终显示真实 ETA。
  useEffect(() => {
    if (!order) return;
    if (!canAdvance(order)) return;
    const delay = nextAdvanceDelayMs(order);
    const timer = window.setTimeout(() => {
      replaceOrder(advanceOrder(order));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [order, replaceOrder]);

  const contactRoles = useMemo(
    () => (order ? orderContactRoles(order) : []),
    [order],
  );

  if (!order) {
    return (
      <div>
        <PageHeader title="订单追踪" showBack backTo="/orders" />
        <div className="page">
          <div className="empty-state">
            <div className="emoji">📭</div>
            <p>没有找到这个订单。</p>
            <Link to="/orders" className="btn btn--primary mt">查看订单记录</Link>
          </div>
        </div>
      </div>
    );
  }

  const done = isCompleted(order);

  // ETA 实时倒数：剩余分钟数映射为秒数，每秒递减
  const remainingSec = remainingMinutes(order) * 60;
  const { secondsLeft } = useCountdown(done ? 0 : remainingSec);
  const countdownText = done ? (order.flow === 'takeout' ? '订单已送达' : '订单已完成') : formatCountdown(secondsLeft);
  const progress = progressPercent(order);

  function openChat(roleType: RoleType) {
    setChatRole({ roleType, roleName: ROLE_NAMES[roleType] });
  }

  function handleReorder() {
    const newOrder = reorder(order!.id);
    if (newOrder) navigate(`/order/${newOrder.id}`);
  }

  // 骑手信息（确定性，根据订单 id）
  const riderName = pickRiderName(order);
  const riderDistance = pickRiderDistance(order);
  // 模拟车牌（确定性，根据订单 id 哈希）
  const riderPlate = useMemo(() => {
    let h = 0;
    for (let i = 0; i < order.id.length; i++) h = (h * 31 + order.id.charCodeAt(i)) >>> 0;
    const cities = ['沪', '苏', '浙'];
    const letters = 'ABCDEFGH';
    return `${cities[h % cities.length]}${letters[(h >> 4) % letters.length]}·${(h % 9000 + 1000)}`;
  }, [order.id]);

  return (
    <div>
      <PageHeader title="订单追踪" subtitle={order.storeName} backTo="/orders" />
      <div className="page">
        <div className="order-status-banner">
          <p className="order-status-banner__label">{statusLabel(order)}</p>
          <p className="order-status-banner__eta">{countdownText}</p>
          {/* 进度条 */}
          <div className="order-progress">
            <div className="order-progress__bar" style={{ width: `${progress}%` }} />
          </div>
          {order.flow === 'takeout' && !done && (
            <p className="order-status-banner__sub tiny muted">
              骑手 {riderName} · 距你 {riderDistance}
            </p>
          )}
          <p className="order-status-banner__sub tiny muted">
            订单号 {order.id} · {done ? '已完成' : '正在为你处理'}
          </p>
        </div>

        {/* 外卖骑手卡（更丰富的配送员信息） */}
        {order.flow === 'takeout' && !done && (
          <div className="card rider-card">
            <span className="rider-card__avatar" aria-hidden>🛵</span>
            <div className="rider-card__body">
              <p className="rider-card__name">{riderName}</p>
              <p className="tiny muted">车牌 {riderPlate} · 距你 {riderDistance}</p>
            </div>
            <button className="rider-card__call" aria-label="联系骑手" onClick={() => openChat('rider')}>
              <Phone size={16} color="var(--primary)" />
            </button>
          </div>
        )}

        {/* 模拟地图（开发文档 7） */}
        <SimulatedMapCard order={order} />

        <h2 className="section-title">订单进度</h2>
        <div className="card">
          <OrderTimeline order={order} />
        </div>

        <h2 className="section-title">服务消息</h2>
        <div className="card">
          <AgentMessageList messages={order.messages} />
        </div>

        {/* 联系入口 */}
        {!done ? (
          <>
            <h2 className="section-title">联系服务</h2>
            <div className="contact-grid">
              {contactRoles.map((role) => (
                <button key={role} className="contact-btn" onClick={() => openChat(role)}>
                  <span className="contact-btn__avatar" aria-hidden>{roleAvatar(role)}</span>
                  {ROLE_NAMES[role]}
                </button>
              ))}
              <button className="contact-btn" onClick={() => openChat('customer_service')}>
                <span className="contact-btn__avatar" aria-hidden>{roleAvatar('customer_service')}</span>
                联系客服
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="section-title">订单已完成</h2>
            <div className="card order-done-actions">
              <Button variant="secondary" size="block" onClick={() => openChat('after_sales')}>
                售后复盘
              </Button>
              <Button variant="primary" size="block" onClick={handleReorder}>
                <RotateCcw size={15} /> 再来一单
              </Button>
              <Link to="/orders" className="btn btn--ghost btn--block">
                查看订单
              </Link>
              <Link to="/" className="btn btn--ghost btn--block">
                <Home size={15} /> 回到首页
              </Link>
            </div>
          </>
        )}

        <h2 className="section-title">订单信息</h2>
        <OrderSummaryCard order={order} />
        {order.note && (
          <div className="card mt-sm">
            <p className="tiny muted">备注</p>
            <p className="tiny mt-sm">{order.note}</p>
          </div>
        )}
        <div className="card mt-sm">
          <p className="tiny muted">收货地址</p>
          <p className="tiny mt-sm">{order.address}</p>
        </div>

        <p className="disclaimer">当前为模拟体验订单，不产生真实交易。</p>
      </div>

      {chatRole && (
        <AgentChatDrawer
          roleType={chatRole.roleType}
          roleName={chatRole.roleName}
          order={order}
          seedMessages={order.messages}
          open={true}
          onClose={() => setChatRole(null)}
        />
      )}
    </div>
  );
}
