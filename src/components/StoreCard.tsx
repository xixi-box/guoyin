import { Link } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';
import type { Store } from '../types';
import { storeCoverGradient } from '../data/mockData';

// 店铺卡片（开发文档 3.4）：评分 / 月销 / 关注 / 配送费 / 起送价 / 发货地。
export function StoreCard({ store }: { store: Store }) {
  return (
    <Link to={`/store/${store.id}`} className="store-card card">
      <div
        className="store-card__cover"
        style={{ background: storeCoverGradient(store.id, store.categoryId) }}
      >
        <span className="store-card__cover-label">{store.name}</span>
      </div>
      <div className="store-card__body">
        <h3 className="store-card__name">{store.name}</h3>
        <div className="store-card__meta">
          <span className="store-card__rating">
            <Star size={13} fill="var(--warning)" color="var(--warning)" /> {store.rating}
          </span>
          <span className="muted tiny">月售 {store.monthlySales}</span>
          <span className="muted tiny">关注 {store.followers}</span>
        </div>
        <div className="store-card__delivery">
          <span className="store-card__time">
            <Clock size={13} color="var(--text-sub)" /> {store.deliveryTime}
          </span>
          {store.minOrder > 0 ? (
            <span className="muted tiny">起送 ¥{store.minOrder}</span>
          ) : null}
          {store.deliveryFee > 0 ? (
            <span className="muted tiny">配送 ¥{store.deliveryFee}</span>
          ) : (
            <span className="muted tiny">免配送费</span>
          )}
          {store.shipFrom && <span className="muted tiny">发货 {store.shipFrom}</span>}
        </div>
        <p className="store-card__ann tiny muted">{store.announcement}</p>
        {store.coupons.length > 0 && (
          <div className="store-card__coupons">
            {store.coupons.slice(0, 2).map((c) => (
              <span key={c.id} className="tag tag--soft">{c.text}</span>
            ))}
          </div>
        )}
        {store.tags.length > 0 && (
          <div className="store-card__tags">
            {store.tags.slice(0, 3).map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
