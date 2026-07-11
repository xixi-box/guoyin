import { Minus, Plus, Trash2, Check } from 'lucide-react';
import type { CartItem, Product } from '../types';
import { ProductImage } from './ProductImage';
import { computeUnitPrice, specLabel } from '../store/cartStore';

interface CartItemRowProps {
  product: Product;
  item: CartItem;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
  onToggle?: () => void;
}

export function CartItemRow({ product, item, onInc, onDec, onRemove, onToggle }: CartItemRowProps) {
  const specText = specLabel(product, item.selectedSpecs) || '默认规格';
  const unitPrice = computeUnitPrice(product, item.selectedSpecs);
  const selected = item.selected !== false; // 兜底 true
  return (
    <div className={`cart-row card${selected ? ' cart-row--selected' : ''}`}>
      {onToggle && (
        <button
          className={`cart-row__check${selected ? ' cart-row__check--on' : ''}`}
          onClick={onToggle}
          aria-label={selected ? '取消选择' : '选择'}
          aria-pressed={selected}
        >
          {selected && <Check size={12} color="#fff" />}
        </button>
      )}
      <ProductImage product={product} rounded={10} />
      <div className="cart-row__body">
        <h4 className="cart-row__name">{product.title}</h4>
        <p className="cart-row__spec tiny muted">{specText}</p>
        <span className="price">
          <span className="unit">¥</span>
          {unitPrice.toFixed(2)}
          {product.originalPrice && product.originalPrice > unitPrice && (
            <span className="price-original">¥{product.originalPrice.toFixed(2)}</span>
          )}
        </span>
      </div>
      <div className="cart-row__actions">
        <button className="icon-btn" onClick={onRemove} aria-label="删除">
          <Trash2 size={16} color="var(--text-sub)" />
        </button>
        <div className="qty">
          <button className="qty__btn" onClick={onDec} aria-label="减少">
            <Minus size={14} />
          </button>
          <span className="qty__num">{item.quantity}</span>
          <button className="qty__btn" onClick={onInc} aria-label="增加">
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
