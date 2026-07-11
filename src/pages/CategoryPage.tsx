import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { CategoryId } from '../types';
import { getCategory, getProductsByCategory } from '../data/mockData';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';

type SortKey = 'default' | 'sales' | 'price-asc' | 'price-desc' | 'rating';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'default', label: '综合' },
  { key: 'sales', label: '销量' },
  { key: 'price-asc', label: '价格↑' },
  { key: 'price-desc', label: '价格↓' },
  { key: 'rating', label: '评分' },
];

export default function CategoryPage() {
  const { categoryId = '' } = useParams();
  const category = getCategory(categoryId);
  const [sortKey, setSortKey] = useState<SortKey>('default');

  const products = useMemo(() => {
    const list = getProductsByCategory(categoryId as CategoryId);
    const sorted = [...list];
    switch (sortKey) {
      case 'sales':
        return sorted.sort((a, b) => b.reviewCount - a.reviewCount);
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      default:
        return sorted;
    }
  }, [categoryId, sortKey]);

  if (!category) {
    return (
      <div className="page">
        <PageHeader title="频道不存在" showBack />
        <div className="empty-state">
          <div className="emoji">🔍</div>
          <p>没有找到这个频道。</p>
          <Link to="/" className="btn btn--primary mt">回到首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={category.name} subtitle={category.slogan} showBack />
      <div className="page">
        <div className="category-hero">
          <p className="category-hero__name">
            {category.icon} {category.name}
          </p>
          <p className="category-hero__slogan">{category.slogan}</p>
          <p className="category-hero__desc">{category.description}</p>
        </div>

        <div className="category-filter">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              className={`filter-chip${sortKey === opt.key ? ' filter-chip--active' : ''}`}
              onClick={() => setSortKey(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <h2 className="section-title">
          商品推荐
          <span className="more">{products.length} 件</span>
        </h2>
        {products.length === 0 ? (
          <p className="tiny muted">该频道暂无可展示商品。</p>
        ) : (
          <div className="product-waterfall">
            {products.slice(0, 60).map((product) => (
              <div key={product.id} className="product-waterfall__item">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
