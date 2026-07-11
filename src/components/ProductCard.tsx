import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { Product } from '../types';
import { ProductImage } from './ProductImage';
import { getStore } from '../data/mockData';

// 商品卡片（开发文档 3.3）：展示 title / subtitle / 券后价 / 原价划线 /
// salesText / rating / deliveryText / storeName / couponText / promotionTag。
export function ProductCard({ product }: { product: Product }) {
  const store = getStore(product.storeId);
  return (
    <Link to={`/product/${product.id}`} className="product-card card">
      <ProductImage product={product} rounded={12} />
      <div className="product-card__body">
        <h3 className="product-card__name">{product.title}</h3>
        {product.subtitle && <p className="product-card__sub tiny muted">{product.subtitle}</p>}
        <div className="product-card__meta">
          <span className="product-card__rating">
            <Star size={11} fill="var(--warning)" color="var(--warning)" /> {product.rating}
          </span>
          <span className="muted tiny">{product.salesText}</span>
        </div>
        <div className="product-card__bottom">
          <span className="price">
            <span className="unit">¥</span>
            {product.price.toFixed(2)}
            {product.originalPrice && (
              <span className="price-original">¥{product.originalPrice.toFixed(2)}</span>
            )}
          </span>
          {product.couponText && <span className="product-card__coupon">{product.couponText}</span>}
        </div>
        <div className="product-card__footer">
          {store && <span className="tiny muted">{store.name}</span>}
          {product.deliveryText && (
            <span className="product-card__delivery tiny">{product.deliveryText}</span>
          )}
        </div>
        {product.promotionTags.length > 0 && (
          <div className="product-card__tags">
            {product.promotionTags.slice(0, 2).map((t) => (
              <span key={t} className="tag tag--soft">{t}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

// 横向列表行（用于店铺页 / 分类页商品列表）。
export function ProductRow({ product }: { product: Product }) {
  const store = getStore(product.storeId);
  return (
    <Link to={`/product/${product.id}`} className="product-row card">
      <ProductImage product={product} rounded={10} ratio="1 / 1" />
      <div className="product-row__body">
        <h4 className="product-row__name">{product.title}</h4>
        {product.subtitle && <p className="product-row__sub tiny muted">{product.subtitle}</p>}
        <div className="product-row__meta">
          <span className="product-row__rating">
            <Star size={11} fill="var(--warning)" color="var(--warning)" /> {product.rating}
          </span>
          <span className="muted tiny">{product.salesText}</span>
        </div>
        <div className="product-row__bottom">
          <span className="price">
            <span className="unit">¥</span>
            {product.price.toFixed(2)}
            {product.originalPrice && (
              <span className="price-original">¥{product.originalPrice.toFixed(2)}</span>
            )}
          </span>
          {product.couponText && <span className="product-row__coupon">{product.couponText}</span>}
        </div>
        <div className="product-row__footer">
          {store && <span className="tiny muted">{store.name}</span>}
          {product.deliveryText && (
            <span className="product-row__delivery tiny">{product.deliveryText}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
