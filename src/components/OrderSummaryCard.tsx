import type { Order } from '../types';
import { formatPrice } from '../utils/money';
import { formatTime } from '../utils/time';
import { isCompleted, isCancelled, statusLabel, computeETA } from '../services/orderService';
import { Badge } from './Badge';

export function OrderSummaryCard({ order }: { order: Order }) {
  const done = isCompleted(order);
  const cancelled = isCancelled(order);
  const variant = cancelled ? 'default' : done ? 'success' : 'info';
  return (
    <div className="card order-summary">
      <div className="order-summary__head">
        <div>
          <p className="order-summary__store">{order.storeName}</p>
          <p className="tiny muted">{formatTime(order.createdAt)}</p>
        </div>
        <Badge text={statusLabel(order)} variant={variant} />
      </div>
      <div className="order-summary__items">
        {order.items.map((item) => (
          <div key={item.productId + JSON.stringify(item.selectedSpecs)} className="order-summary__item">
            <span className="order-summary__name">
              {item.productTitle}
              {item.specLabel && (
                <span className="tiny muted"> · {item.specLabel}</span>
              )}
            </span>
            <span className="tiny muted">x{item.quantity}</span>
            <span className="tiny">¥{(item.unitPrice * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      {!done && !cancelled && (
        <p className="order-summary__eta tiny">{order.etaText || computeETA(order)}</p>
      )}
      <div className="order-summary__total">
        <span>合计</span>
        <span className="price">{formatPrice(order.totalPrice)}</span>
      </div>
    </div>
  );
}
