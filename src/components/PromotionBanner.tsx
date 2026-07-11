import { Link } from 'react-router-dom';
import type { Promotion } from '../types';
import { resolveGradient } from '../data/mockData';

// 首页活动横幅（开发文档 3.2 / 10.1）：4 个促销区块横向滑动。
export function PromotionBanner({
  promotions,
  linkBase = '/',
}: {
  promotions: Promotion[];
  linkBase?: string;
}) {
  return (
    <div className="promo-banner">
      {promotions.map((p) => (
        <Link
          key={p.id}
          to={linkBase}
          className="promo-banner__item"
          style={{ background: resolveGradient(p.banner) }}
        >
          <p className="promo-banner__title" style={{ color: '#fff' }}>
            {p.title}
          </p>
          <p className="promo-banner__sub" style={{ color: 'rgba(255,255,255,.9)' }}>
            {p.subtitle}
          </p>
        </Link>
      ))}
    </div>
  );
}
