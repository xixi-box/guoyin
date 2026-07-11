import { Link } from 'react-router-dom';
import { ClipboardList, Settings, Info, ChevronRight, PiggyBank, Flame } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useOrders } from '../store/orderStore';
import { useStats } from '../store/statsStore';

// 「我的」页面：用户信息 + 省钱/减热量沉浸式统计卡 + 入口。
export default function ProfilePage() {
  const { orders } = useOrders();
  const { stats } = useStats();

  const entries = [
    { to: '/orders', label: '我的订单', desc: `${orders.length} 个订单`, icon: ClipboardList },
    { to: '/settings', label: '设置', desc: 'AI 模式 / 数据管理', icon: Settings },
  ];

  // 卡路里为 0 时显示「—」，避免出现「0 千卡」造成困惑
  const calorieText = stats.totalCaloriesAvoided > 0 ? `${stats.totalCaloriesAvoided} 千卡` : '—';

  return (
    <div>
      <PageHeader title="我的" showBack={false} />
      <div className="page">
        <div className="profile-card card">
          <div className="profile-card__avatar">👤</div>
          <div className="profile-card__info">
            <p className="profile-card__name">体验用户</p>
            <p className="profile-card__phone tiny muted">138****0000</p>
            <p className="profile-card__tag tiny muted">过瘾商城 · 模拟体验用户</p>
          </div>
        </div>

        {/* 沉浸式统计：默默累计的省钱与减热量 */}
        <div className="stats-grid">
          <div className="card stat-card stat-card--saved">
            <span className="stat-card__icon"><PiggyBank size={18} color="var(--danger)" /></span>
            <p className="stat-card__value">¥{stats.totalSaved.toFixed(2)}</p>
            <p className="stat-card__label tiny muted">累计省下</p>
          </div>
          <div className="card stat-card stat-card--calorie">
            <span className="stat-card__icon"><Flame size={18} color="var(--warning)" /></span>
            <p className="stat-card__value">{calorieText}</p>
            <p className="stat-card__label tiny muted">减少摄入</p>
          </div>
          <div className="card stat-card stat-card--orders">
            <span className="stat-card__icon"><ClipboardList size={18} color="var(--info)" /></span>
            <p className="stat-card__value">{stats.orderCount}</p>
            <p className="stat-card__label tiny muted">体验订单</p>
          </div>
        </div>

        <div className="profile-entries">
          {entries.map((e) => (
            <Link key={e.to} to={e.to} className="card profile-entry">
              <span className="profile-entry__icon">
                <e.icon size={18} color="var(--primary)" />
              </span>
              <div className="profile-entry__body">
                <p className="profile-entry__label">{e.label}</p>
                <p className="profile-entry__desc tiny muted">{e.desc}</p>
              </div>
              <ChevronRight size={16} color="var(--text-sub)" />
            </Link>
          ))}
        </div>

        <div className="card profile-notice">
          <p className="tiny muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Info size={13} /> 体验边界说明
          </p>
          <p className="tiny mt-sm">
            过瘾商城为模拟消费体验 Demo，所有商品、店铺、订单、骑手、快递员均为模拟数据，
            不产生真实支付、真实发货或真实配送。AI 角色回复由 LongCat-2.0 或自定义模型生成。
          </p>
          <p className="tiny muted mt-sm">
            省钱按商品折扣与优惠券抵扣累计；减热量仅对奶茶/食品饮料按规格（甜度/杯型）估算，仅供参考。
          </p>
        </div>

        <p className="disclaimer">Powered by TRAE · 模拟体验商城</p>
      </div>
    </div>
  );
}
