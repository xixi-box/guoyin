import { Check } from 'lucide-react';
import type { Order } from '../types';
import { STATUS_FLOWS, getStatusIndex } from '../services/orderService';
import { formatTime } from '../utils/time';

// 订单状态时间线（开发文档 6.x）：按 order.flow 取对应流。
export function OrderTimeline({ order }: { order: Order }) {
  const flow = STATUS_FLOWS[order.flow];
  const currentIndex = getStatusIndex(order);
  return (
    <ol className="timeline">
      {flow.map((item, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        const timeEntry = order.timeline.find((t) => t.status === item.status);
        return (
          <li
            key={item.status}
            className={`timeline__item${done ? ' is-done' : ''}${active ? ' is-active' : ''}`}
          >
            <span className="timeline__dot">
              {done ? <Check size={12} color="#fff" /> : <span className="timeline__dot-inner" />}
            </span>
            <div className="timeline__content">
              <p className="timeline__label">{item.label}</p>
              {timeEntry && <p className="timeline__time tiny muted">{formatTime(timeEntry.time)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
