import type { ProductSpecOption } from '../types';

interface ProductSpecsProps {
  specs: ProductSpecOption[];
  selected: Record<string, string>;
  onChange: (specId: string, valueId: string) => void;
}

// 商品规格选择（开发文档 4.4）：values 含 id/label/priceDelta/stock。
// 选中后展示 priceDelta 累加（具体计算见 cartStore.computeUnitPrice）。
export function ProductSpecs({ specs, selected, onChange }: ProductSpecsProps) {
  if (specs.length === 0) return null;
  return (
    <div className="product-specs">
      {specs.map((spec) => (
        <div key={spec.id} className="product-specs__group">
          <p className="product-specs__title">{spec.name}</p>
          <div className="product-specs__options">
            {spec.values.map((value) => {
              const active = selected[spec.id] === value.id;
              const stockOut = value.stock === 0;
              return (
                <button
                  key={value.id}
                  type="button"
                  disabled={stockOut}
                  className={`chip${active ? ' chip--active' : ''}${stockOut ? ' chip--disabled' : ''}`}
                  onClick={() => onChange(spec.id, value.id)}
                >
                  {value.label}
                  {value.priceDelta ? (
                    <span className="chip__delta">+¥{value.priceDelta}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// 校验是否所有规格都已选择。
export function allSpecsSelected(
  specs: ProductSpecOption[],
  selected: Record<string, string>,
): boolean {
  return specs.every((spec) => Boolean(selected[spec.id]));
}
