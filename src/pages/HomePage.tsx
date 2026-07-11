import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, MapPin } from 'lucide-react';
import {
  categories,
  getFeaturedProducts,
  getProductsByCategory,
  stores,
  promotions,
  homepageCoupons,
  searchProducts,
} from '../data/mockData';
import { CITY_LABEL } from '../data/logistics';
import { CategoryGrid } from '../components/CategoryGrid';
import { StoreCard } from '../components/StoreCard';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { PromotionBanner } from '../components/PromotionBanner';
import { CouponBar } from '../components/CouponBar';
import { ProductCardSkeleton } from '../components/Skeleton';
import { useCountdown, formatFlashSale } from '../hooks/useCountdown';
import { useCart } from '../store/cartStore';

export default function HomePage() {
  const navigate = useNavigate();
  const { count } = useCart();
  const [keyword, setKeyword] = useState('');

  const featuredStores = useMemo(() => stores.slice(0, 6), []);
  const featuredProducts = useMemo(() => getFeaturedProducts(10), []);

  // 限时秒杀：取外卖前 4 个商品 + 2 小时倒计时（ephemeral，刷新重置）。
  const flashItems = useMemo(() => getProductsByCategory('takeout').slice(0, 4), []);
  const { secondsLeft: flashLeft } = useCountdown(2 * 60 * 60);
  const { h, m, s } = formatFlashSale(flashLeft);

  // 今日热门骨架占位：200ms 假延迟让 shimmer 闪现，提升真实感。
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 200);
    return () => window.clearTimeout(t);
  }, []);

  // 4 个促销区块对应的品类商品
  const promoProducts = useMemo(() => {
    const map: Record<string, ReturnType<typeof getProductsByCategory>> = {
      'promo-limit-time': getProductsByCategory('takeout').slice(0, 6),
      'promo-new-user': getFeaturedProducts(6),
      'promo-late-night': getProductsByCategory('takeout').slice(6, 12),
      'promo-digital': getProductsByCategory('phone-digital').slice(0, 6),
    };
    return map;
  }, []);

  function handleSearch() {
    const kw = keyword.trim();
    if (!kw) return;
    const results = searchProducts(kw);
    if (results.length > 0) {
      // 跳到第一个匹配商品所在品类
      navigate(`/category/${results[0].categoryId}`);
      return;
    }
    const matchedCategory = categories.find(
      (c) => c.name.includes(kw) || c.id.includes(kw),
    );
    navigate(`/category/${matchedCategory?.id ?? 'takeout'}`);
  }

  return (
    <div className="page home-page">
      {/* 顶部：城市定位 + 搜索 + 购物车 */}
      <div className="home-header">
        <div className="home-header__left">
          <p className="home-header__city">
            <MapPin size={14} color="var(--primary)" /> {CITY_LABEL}
          </p>
          <h1 className="home-header__logo">过瘾商城</h1>
        </div>
        <Link to="/cart" className="home-header__cart" aria-label="购物车">
          <ShoppingCart size={22} color="var(--text-main)" />
          {count > 0 && <span className="home-header__badge">{count}</span>}
        </Link>
      </div>

      {/* 搜索框 */}
      <div className="search-box">
        <Search size={16} color="var(--text-sub)" />
        <input
          className="search-box__input"
          placeholder="搜索奶茶、手机、健身卡、会员..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />
      </div>

      {/* 模拟体验说明卡 + Powered by TRAE（开发文档 1.4 / 14） */}
      <div className="home-notice">
        <p className="home-notice__title">过瘾商城 · 模拟消费体验</p>
        <p className="home-notice__text">
          在这里可以逛店、下单、追踪配送，但不会产生真实支付或真实配送。
        </p>
        <p className="powered-by-trae">Powered by TRAE</p>
      </div>

      {/* 活动 Banner */}
      <PromotionBanner promotions={promotions} />

      {/* 限时秒杀行 */}
      <div className="flash-sale card">
        <div className="flash-sale__head">
          <span className="flash-sale__title">⚡ 限时秒杀</span>
          <span className="flash-sale__countdown" aria-label="距结束">
            <span className="flash-sale__digit">{h}</span>
            <span className="flash-sale__sep">:</span>
            <span className="flash-sale__digit">{m}</span>
            <span className="flash-sale__sep">:</span>
            <span className="flash-sale__digit">{s}</span>
          </span>
        </div>
        <div className="flash-sale__list scroll-x">
          {flashItems.map((product) => (
            <Link key={product.id} to={`/product/${product.id}`} className="flash-item">
              <ProductImage product={product} rounded={8} ratio="1 / 1" />
              <span className="flash-item__name tiny">{product.title}</span>
              <span className="flash-item__price">¥{product.price.toFixed(2)}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 优惠券横条 */}
      <h2 className="section-title">领优惠券</h2>
      <CouponBar coupons={homepageCoupons} />

      {/* 频道入口（15 频道宫格） */}
      <h2 className="section-title">逛频道</h2>
      <CategoryGrid categories={categories} />

      {/* 推荐店铺 */}
      <h2 className="section-title">
        推荐店铺
        <span className="more">为你挑了几家</span>
      </h2>
      <div className="stack">
        {featuredStores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>

      {/* 促销区块商品流 */}
      {promotions.map((promo) => (
        <div key={promo.id}>
          <h2 className="section-title">
            {promo.title}
            <span className="more">{promo.subtitle}</span>
          </h2>
          <div className="product-waterfall">
            {(promoProducts[promo.id] ?? []).map((product) => (
              <div key={product.id} className="product-waterfall__item">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* 今日热门瀑布流 */}
      <h2 className="section-title">今日热门</h2>
      <div className="product-waterfall">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="product-waterfall__item">
                <ProductCardSkeleton />
              </div>
            ))
          : featuredProducts.map((product) => (
              <div key={product.id} className="product-waterfall__item">
                <ProductCard product={product} />
              </div>
            ))}
      </div>

      <p className="disclaimer">当前为模拟体验商城，不产生真实交易、真实发货或真实配送。</p>
    </div>
  );
}
