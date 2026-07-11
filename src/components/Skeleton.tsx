// 骨架占位组件：在数据加载位显示 shimmer 占位，提升真实感。
// 用法：<Skeleton width="100%" height={120} /> 或 <Skeleton.Circle size={48} />
interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ width = '100%', height = 16, radius, className = '', style }: SkeletonProps) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: radius ?? undefined, ...style }}
      aria-hidden
    />
  );
}

// 圆形头像占位
export function SkeletonCircle({ size = 40, className = '' }: { size?: number; className?: string }) {
  return <span className={`skeleton skeleton--circle ${className}`} style={{ width: size, height: size }} aria-hidden />;
}

// 商品卡片骨架（瀑布流占位用）
export function ProductCardSkeleton() {
  return (
    <div className="product-card card">
      <Skeleton width="100%" height={130} radius={12} />
      <div className="product-card__body">
        <Skeleton width="80%" height={14} />
        <Skeleton width="50%" height={11} style={{ marginTop: 6 }} />
        <div className="product-card__bottom" style={{ marginTop: 8 }}>
          <Skeleton width="40%" height={16} />
        </div>
        <Skeleton width="60%" height={11} style={{ marginTop: 8 }} />
      </div>
    </div>
  );
}
