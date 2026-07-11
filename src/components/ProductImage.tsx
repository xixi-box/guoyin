import type { Product } from '../types';
import { resolveProductImage } from '../services/imageGenerator';

// 商品图组件：统一解析 product.image（支持 'gen:categoryId:productId' 形式）为 data URI。
// 替换 V1 的 GradientCover 商品图入口，使用本地 SVG 生成图（开发文档 5.x）。
export function ProductImage({
  product,
  className = 'product-image',
  alt,
  ratio = '1 / 1',
  rounded = 8,
}: {
  product: Product;
  className?: string;
  alt?: string;
  ratio?: string;
  rounded?: number;
}) {
  const src = resolveProductImage(product.image, product);
  return (
    <div
      className={className}
      style={{ aspectRatio: ratio, borderRadius: rounded, overflow: 'hidden' }}
    >
      <img
        src={src}
        alt={alt ?? product.title}
        loading="lazy"
        onError={(e) => {
          // data URI 极少失败；兜底隐藏避免破版。
          (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
        }}
      />
    </div>
  );
}
