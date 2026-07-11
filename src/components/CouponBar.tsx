import type { Coupon } from '../types';

// 首页优惠券横条（开发文档 3.2）：横向滑动 chip 列表。
export function CouponBar({ coupons }: { coupons: Coupon[] }) {
  return (
    <div className="coupon-bar">
      {coupons.map((c) => (
        <div key={c.id} className="coupon-bar__item">
          <span className="coupon-bar__text">{c.text}</span>
          <span className="coupon-bar__scope">{c.scope}</span>
        </div>
      ))}
    </div>
  );
}
