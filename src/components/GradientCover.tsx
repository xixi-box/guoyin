import { resolveGradient } from '../data/mockData';

// 把 mockData 中的 cover/image 字段渲染为渐变封面。
export function GradientCover({
  gradientKey,
  label,
  ratio = '4 / 3',
  rounded = 12,
}: {
  gradientKey: string;
  label?: string;
  ratio?: string;
  rounded?: number;
}) {
  return (
    <div
      className="gradient-cover gradient-cover--label"
      style={{
        background: resolveGradient(gradientKey),
        aspectRatio: ratio,
        borderRadius: rounded,
      }}
    >
      {label && <span className="gradient-cover__text">{label}</span>}
    </div>
  );
}
