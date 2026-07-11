import { Link } from 'react-router-dom';
import type { Category } from '../types';

// 开发文档第 4.2 节首页：频道入口。
export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="category-grid">
      {categories.map((cat) => (
        <Link key={cat.id} to={`/category/${cat.id}`} className="category-grid__item">
          <span className="category-grid__icon">{cat.icon}</span>
          <span className="category-grid__name">{cat.name}</span>
          <span className="category-grid__slogan">{cat.slogan}</span>
        </Link>
      ))}
    </div>
  );
}
