import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Check } from 'lucide-react';
import type { CartItem, Product } from '../types';
import { PageHeader } from '../components/PageHeader';
import { CartItemRow } from '../components/CartItemRow';
import { Button } from '../components/Button';
import { useCart, computeUnitPrice } from '../store/cartStore';
import { getProduct, getStore } from '../data/mockData';
import { formatPrice } from '../utils/money';
import { estimateItemSavings } from '../services/calorieService';

interface CartLine {
  product: Product;
  item: CartItem;
}

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, toggleSelect, toggleSelectAll, clear } = useCart();

  // 把购物车条目解析为可展示的行，过滤掉已不存在的商品。
  const lines = useMemo(() => {
    const result: CartLine[] = [];
    for (const item of items) {
      const product = getProduct(item.productId);
      if (product) result.push({ product, item });
    }
    return result;
  }, [items]);

  // 按 storeId 分组，模拟真实电商按店铺拆单的购物车。
  const groups = useMemo(() => {
    const map = new Map<string, { storeName: string; lines: CartLine[] }>();
    for (const line of lines) {
      const store = getStore(line.product.storeId);
      const storeName = store?.name ?? '过瘾商城';
      const key = line.product.storeId;
      if (!map.has(key)) map.set(key, { storeName, lines: [] });
      map.get(key)!.lines.push(line);
    }
    return Array.from(map.values());
  }, [lines]);

  // 合计只算选中项
  const selectedLines = useMemo(() => lines.filter((l) => l.item.selected !== false), [lines]);
  const total = useMemo(
    () =>
      selectedLines.reduce(
        (sum, { product, item }) => sum + computeUnitPrice(product, item.selectedSpecs) * item.quantity,
        0,
      ),
    [selectedLines],
  );
  const savings = useMemo(
    () =>
      selectedLines.reduce(
        (sum, { product, item }) => sum + estimateItemSavings(product) * item.quantity,
        0,
      ),
    [selectedLines],
  );

  const allSelected = lines.length > 0 && lines.every((l) => l.item.selected !== false);

  return (
    <div>
      <PageHeader
        title="购物车"
        subtitle={`${lines.length} 种商品`}
        right={
          lines.length > 0 ? (
            <button className="tiny muted" onClick={clear}>
              <Trash2 size={14} /> 清空
            </button>
          ) : undefined
        }
      />
      <div className="page">
        {lines.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">🛒</div>
            <p>购物车还是空的。</p>
            <p className="tiny muted mt-sm">去逛逛，挑点喜欢的。</p>
            <Link to="/" className="btn btn--primary mt">去逛逛</Link>
          </div>
        ) : (
          <>
            {/* 全选 */}
            <div className="cart-select-all">
              <button
                className={`cart-row__check${allSelected ? ' cart-row__check--on' : ''}`}
                onClick={() => toggleSelectAll(!allSelected)}
                aria-label={allSelected ? '取消全选' : '全选'}
                aria-pressed={allSelected}
              >
                {allSelected && <Check size={12} color="#fff" />}
              </button>
              <span className="tiny muted">全选 · 已选 {selectedLines.length} 件</span>
            </div>

            {groups.map((group) => (
              <div key={group.storeName + group.lines[0].product.storeId} className="cart-group">
                <p className="cart-group__title tiny muted">
                  🏪 {group.storeName}
                </p>
                <div className="cart-list">
                  {group.lines.map(({ product, item }) => (
                    <CartItemRow
                      key={product.id + JSON.stringify(item.selectedSpecs)}
                      product={product}
                      item={item}
                      onToggle={() => toggleSelect(product.id, item.selectedSpecs)}
                      onInc={() => updateQuantity(product.id, item.selectedSpecs, item.quantity + 1)}
                      onDec={() => updateQuantity(product.id, item.selectedSpecs, item.quantity - 1)}
                      onRemove={() => removeItem(product.id, item.selectedSpecs)}
                    />
                  ))}
                </div>
              </div>
            ))}

            <div className="sticky-bottom mt">
              {savings > 0 && (
                <p className="cart-savings tiny">本单预计省 <span className="cart-savings__num">¥{savings.toFixed(2)}</span></p>
              )}
              <div className="between mb">
                <span className="muted">合计</span>
                <span className="price" style={{ fontSize: 18 }}>{formatPrice(total)}</span>
              </div>
              <Button variant="primary" size="block" disabled={selectedLines.length === 0} onClick={() => navigate('/checkout')}>
                去下单{selectedLines.length > 0 ? ` · ${selectedLines.length} 件` : ''}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
