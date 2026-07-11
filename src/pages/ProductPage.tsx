import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Star } from 'lucide-react';
import { getProduct, getStore } from '../data/mockData';
import { resolveProductImage } from '../services/imageGenerator';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { ProductSpecs, allSpecsSelected } from '../components/ProductSpecs';
import { AgentChatDrawer } from '../components/AgentChatDrawer';
import { useCart, computeUnitPrice } from '../store/cartStore';

export default function ProductPage() {
  const { productId = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const product = getProduct(productId);
  const store = product ? getStore(product.storeId) : undefined;

  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string>>({});
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState('');

  const unitPrice = useMemo(
    () => (product ? computeUnitPrice(product, selectedSpecs) : 0),
    [product, selectedSpecs],
  );

  if (!product) {
    return (
      <div className="page">
        <PageHeader title="商品不存在" showBack />
        <div className="empty-state">
          <div className="emoji">📦</div>
          <p>没有找到这个商品。</p>
          <Link to="/" className="btn btn--primary mt">回到首页</Link>
        </div>
      </div>
    );
  }

  function handleSpecChange(specId: string, valueId: string) {
    setSelectedSpecs((prev) => ({ ...prev, [specId]: valueId }));
  }

  function flashToast(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(''), 1800);
  }

  function handleAddToCart(buyNow = false) {
    if (!product) return;
    if (!allSpecsSelected(product.specs, selectedSpecs)) {
      flashToast('请先选择规格。');
      return;
    }
    addItem(product, selectedSpecs, 1);
    if (buyNow) {
      navigate('/checkout');
    } else {
      flashToast('已加入购物车');
    }
  }

  return (
    <div className="product-detail">
      <PageHeader title={product.title} showBack />

      {/* 图片轮播区域 */}
      <div className="product-detail__gallery">
        <div className="product-detail__hero">
          <img
            src={resolveProductImage(product.image, product)}
            alt={product.title}
          />
        </div>
        {product.images.length > 1 && (
          <div className="product-detail__thumbs">
            {product.images.map((img, i) => (
              <img key={i} src={resolveProductImage(img, product)} alt={`${product.title} ${i + 1}`} />
            ))}
          </div>
        )}
      </div>

      <div className="product-detail__info">
        <div className="product-detail__title-row">
          <h1 className="product-detail__name">{product.title}</h1>
          {product.brand && <span className="product-detail__brand tiny">{product.brand}</span>}
        </div>
        {product.subtitle && <p className="product-detail__subtitle muted">{product.subtitle}</p>}

        <div className="product-detail__price-row">
          <span className="price product-detail__price">
            <span className="unit">¥</span>
            {unitPrice.toFixed(2)}
          </span>
          {product.originalPrice && (
            <span className="price-original">¥{product.originalPrice.toFixed(2)}</span>
          )}
          {product.couponText && (
            <span className="product-detail__coupon">{product.couponText}</span>
          )}
        </div>

        {product.promotionTags.length > 0 && (
          <div className="product-detail__tags">
            {product.promotionTags.map((tag) => (
              <Badge key={tag} text={tag} variant="primary" />
            ))}
          </div>
        )}

        <div className="product-detail__meta">
          <span className="product-detail__rating">
            <Star size={13} fill="var(--warning)" color="var(--warning)" /> {product.rating}
          </span>
          <span className="muted tiny">{product.reviewCount} 条评价</span>
          <span className="muted tiny">{product.salesText}</span>
        </div>
        <p className="product-detail__delivery tiny">{product.deliveryText}</p>

        <p className="product-detail__desc">{product.description}</p>
        {product.detailBullets.length > 0 && (
          <ul className="product-detail__bullets">
            {product.detailBullets.map((b, i) => (
              <li key={i} className="tiny muted">· {b}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="product-section">
        <h2 className="product-section__title">选择规格</h2>
        <ProductSpecs specs={product.specs} selected={selectedSpecs} onChange={handleSpecChange} />
        {product.specs.length > 0 && (
          <p className="product-detail__unit-price tiny muted">
            当前选择到手价：<span className="price">¥{unitPrice.toFixed(2)}</span>
          </p>
        )}
      </div>

      {product.services.length > 0 && (
        <div className="product-section">
          <h2 className="product-section__title">保障服务</h2>
          <div className="product-detail__services">
            {product.services.map((s) => (
              <span key={s} className="tag tag--soft">{s}</span>
            ))}
          </div>
        </div>
      )}

      <div className="product-section">
        <h2 className="product-section__title">用户评价</h2>
        {product.reviews.length === 0 ? (
          <p className="tiny muted">暂无评价。</p>
        ) : (
          product.reviews.slice(0, 3).map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-item__head">
                <span className="review-item__user">{review.userName}</span>
                <span className="tiny muted">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} size={11} fill="var(--warning)" color="var(--warning)" />
                  ))}
                </span>
              </div>
              <p className="tiny">{review.content}</p>
            </div>
          ))
        )}
      </div>

      {store && (
        <div className="product-section">
          <h2 className="product-section__title">店铺信息</h2>
          <Link to={`/store/${store.id}`} className="card store-card store-card--mini">
            <div className="store-card__body">
              <p className="store-card__name">{store.name}</p>
              <div className="store-card__meta">
                <span className="store-card__rating">
                  <Star size={12} fill="var(--warning)" color="var(--warning)" /> {store.rating}
                </span>
                <span className="muted tiny">月售 {store.monthlySales}</span>
                <span className="muted tiny">关注 {store.followers}</span>
              </div>
              <p className="tiny muted">进店逛逛 ›</p>
            </div>
          </Link>
        </div>
      )}

      <div className="product-section">
        <div className="between">
          <div>
            <p className="tiny muted">想问问再下单？</p>
            <p className="tiny">联系商家了解规格与优惠</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setChatOpen(true)}>
            <MessageCircle size={14} /> 问客服
          </Button>
        </div>
      </div>

      <div className="product-bottom-bar">
        <Button variant="secondary" onClick={() => handleAddToCart(false)}>
          加入购物车
        </Button>
        <Button variant="primary" onClick={() => handleAddToCart(true)}>
          立即下单
        </Button>
      </div>

      {toast && <div className="toast">{toast}</div>}

      <AgentChatDrawer
        roleType="merchant"
        roleName="商家客服"
        store={store}
        product={product}
        open={chatOpen}
        onClose={() => setChatOpen(false)}
      />
    </div>
  );
}
