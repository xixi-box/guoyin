import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';
import { STORAGE_KEYS, loadJSON, saveJSON } from '../services/storageService';

// 同一商品不同规格视为不同行。用 productId + 规格签名定位。
// 规格签名按 key 排序，保证不同插入顺序的同内容规格产生相同 key。
export function specKey(selectedSpecs: Record<string, string>): string {
  const entries = Object.entries(selectedSpecs).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify(entries);
}

export function cartLineId(productId: string, selectedSpecs: Record<string, string>): string {
  return `${productId}__${specKey(selectedSpecs)}`;
}

// 计算单品实际价格：基础价 + 选中规格的 priceDelta 累加（开发文档 4.4/4.5）。
export function computeUnitPrice(product: Product, selectedSpecs: Record<string, string>): number {
  let price = product.price;
  for (const spec of product.specs) {
    const valueId = selectedSpecs[spec.id];
    if (!valueId) continue;
    const value = spec.values.find((v) => v.id === valueId);
    if (value?.priceDelta) price += value.priceDelta;
  }
  return price;
}

// 把 selectedSpecs 渲染为可读规格摘要，如「七分糖 / 少冰 / 中杯」。
export function specLabel(product: Product, selectedSpecs: Record<string, string>): string {
  const parts: string[] = [];
  for (const spec of product.specs) {
    const valueId = selectedSpecs[spec.id];
    if (!valueId) continue;
    const value = spec.values.find((v) => v.id === valueId);
    if (value) parts.push(value.label);
  }
  return parts.join(' / ');
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  addItem: (product: Product, selectedSpecs: Record<string, string>, quantity?: number) => void;
  updateQuantity: (productId: string, selectedSpecs: Record<string, string>, quantity: number) => void;
  removeItem: (productId: string, selectedSpecs: Record<string, string>) => void;
  toggleSelect: (productId: string, selectedSpecs: Record<string, string>) => void;
  toggleSelectAll: (selected: boolean) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // 旧数据可能没有 selected 字段，读取时兜底为 true（默认选中）。
  const [items, setItems] = useState<CartItem[]>(() => {
    const loaded = loadJSON<CartItem[]>(STORAGE_KEYS.cart, []);
    return loaded.map((i) => (i.selected === undefined ? { ...i, selected: true } : i));
  });

  useEffect(() => {
    saveJSON(STORAGE_KEYS.cart, items);
  }, [items]);

  const addItem = useCallback(
    (product: Product, selectedSpecs: Record<string, string>, quantity = 1) => {
      setItems((prev) => {
        const id = cartLineId(product.id, selectedSpecs);
        const existing = prev.find((i) => cartLineId(i.productId, i.selectedSpecs) === id);
        if (existing) {
          return prev.map((i) =>
            cartLineId(i.productId, i.selectedSpecs) === id
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          );
        }
        return [...prev, { productId: product.id, quantity, selectedSpecs, selected: true }];
      });
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, selectedSpecs: Record<string, string>, quantity: number) => {
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => cartLineId(i.productId, i.selectedSpecs) !== cartLineId(productId, selectedSpecs))
          : prev.map((i) =>
              cartLineId(i.productId, i.selectedSpecs) === cartLineId(productId, selectedSpecs)
                ? { ...i, quantity }
                : i,
            ),
      );
    },
    [],
  );

  const removeItem = useCallback((productId: string, selectedSpecs: Record<string, string>) => {
    setItems((prev) =>
      prev.filter((i) => cartLineId(i.productId, i.selectedSpecs) !== cartLineId(productId, selectedSpecs)),
    );
  }, []);

  const toggleSelect = useCallback((productId: string, selectedSpecs: Record<string, string>) => {
    setItems((prev) =>
      prev.map((i) =>
        cartLineId(i.productId, i.selectedSpecs) === cartLineId(productId, selectedSpecs)
          ? { ...i, selected: !i.selected }
          : i,
      ),
    );
  }, []);

  const toggleSelectAll = useCallback((selected: boolean) => {
    setItems((prev) => prev.map((i) => ({ ...i, selected })));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    return { items, count, addItem, updateQuantity, removeItem, toggleSelect, toggleSelectAll, clear };
  }, [items, addItem, updateQuantity, removeItem, toggleSelect, toggleSelectAll, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart 必须在 CartProvider 内使用');
  return ctx;
}
