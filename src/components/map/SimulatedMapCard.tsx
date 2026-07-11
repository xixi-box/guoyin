import type { MapPoint, Order } from '../../types';
import {
  buildExpressMapPoints,
  buildTakeoutMapPoints,
  computeETA,
  expressCurrentNodeLabel,
  pickRiderDistance,
  pickRiderName,
  statusLabel,
} from '../../services/orderService';

// 模拟地图组件（开发文档 7.x）。
// 不接入真实地图 SDK，用 SVG 本地绘制 marker / 路线。
// - takeout：商家 + 骑手 + 用户三个 marker，骑手随状态移动
// - express：发货仓 → 中转 → 本地站 → 快递员 → 收货 节点链
// - service：不显示地图，返回简卡
const MARKER_COLOR: Record<MapPoint['type'], string> = {
  store: '#ff6a00',
  rider: '#3b82f6',
  user: '#10b981',
  warehouse: '#9ca3af',
  station: '#3b82f6',
  courier: '#ff6a00',
};

const MARKER_LABEL: Record<MapPoint['type'], string> = {
  store: '店',
  rider: '骑',
  user: '我',
  warehouse: '仓',
  station: '站',
  courier: '递',
};

export function SimulatedMapCard({ order }: { order: Order }) {
  if (order.flow === 'service') {
    return (
      <div className="simulated-map simulated-map--service">
        <p className="simulated-map__eta">{computeETA(order)}</p>
        <p className="simulated-map__sub tiny muted">{statusLabel(order)}</p>
      </div>
    );
  }

  const points =
    order.flow === 'takeout' ? buildTakeoutMapPoints(order) : buildExpressMapPoints(order);

  // 路线 polyline：按节点顺序连线
  const polylinePoints = points
    .map((p) => `${p.x},${p.y}`)
    .join(' ');

  return (
    <div className="simulated-map">
      <svg
        className="simulated-map__svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-label="模拟配送地图"
      >
        {/* 网格背景 */}
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e5e7eb" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#map-grid)" />
        {/* 路线 */}
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="var(--map-route, #3b82f6)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="2,1.5"
          opacity="0.7"
        />
        {/* marker —— 用 inline style.transform 定位，使 CSS transition 生效，骑手随状态平滑滑动 */}
        {points.map((p) => (
          <g
            key={p.id}
            className={`map-marker map-marker--${p.type}`}
            style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
          >
            <circle
              r="3.5"
              fill={MARKER_COLOR[p.type]}
              stroke="#fff"
              strokeWidth="0.8"
            />
            <text
              y="1.2"
              textAnchor="middle"
              fontSize="3"
              fill="#fff"
              fontWeight="700"
            >
              {MARKER_LABEL[p.type]}
            </text>
          </g>
        ))}
      </svg>

      <div className="simulated-map__info">
        <p className="simulated-map__eta">{computeETA(order)}</p>
        {order.flow === 'takeout' ? (
          <p className="simulated-map__sub tiny muted">
            骑手 {pickRiderName(order)} · 距你 {pickRiderDistance(order)}
          </p>
        ) : (
          <p className="simulated-map__sub tiny muted">{expressCurrentNodeLabel(order)}</p>
        )}
      </div>
    </div>
  );
}
