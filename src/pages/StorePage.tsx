import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star, Clock, ShoppingBag } from 'lucide-react';
import { getProductsByStore, getStore } from '../data/mockData';
import { storeCoverGradient } from '../data/mockData';
import { PageHeader } from '../components/PageHeader';
import { ProductRow } from '../components/ProductCard';
import { Button } from '../components/Button';
import { AgentChatDrawer } from '../components/AgentChatDrawer';

export default function StorePage() {
  const { storeId = '' } = useParams();
  const store = getStore(storeId);
  const products = getProductsByStore(storeId);
  const [chatOpen, setChatOpen] = useState(false);

  if (!store) {
    return (
      <div className="page">
        <PageHeader title="店铺不存在" showBack />
        <div className="empty-state">
          <div className="emoji">🏪</div>
          <p>没有找到这家店铺。</p>
          <Link to="/" className="btn btn--primary mt">回到首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={store.name} showBack />
      <div
        className="store-hero-v2"
        style={{ background: storeCoverGradient(store.id, store.categoryId) }}
      >
        <h1 className="store-hero-v2__name">{store.name}</h1>
        <div className="store-hero-v2__meta">
          <span>
            <Star size={13} fill="#fff" color="#fff" /> {store.rating}
          </span>
          <span>月售 {store.monthlySales}</span>
          <span>关注 {store.followers}</span>
        </div>
        <div className="store-hero-v2__delivery">
          <span>
            <Clock size={13} color="#fff" /> {store.deliveryTime}
          </span>
          {store.minOrder > 0 && <span>起送 ¥{store.minOrder}</span>}
          {store.deliveryFee > 0 ? <span>配送 ¥{store.deliveryFee}</span> : <span>免配送费</span>}
          {store.shipFrom && <span>发货 {store.shipFrom}</span>}
        </div>
      </div>

      <div className="page">
        <div className="store-notice">📢 {store.announcement}</div>

        {store.coupons.length > 0 && (
          <div className="store-coupons">
            {store.coupons.map((c) => (
              <span key={c.id} className="tag tag--soft">{c.text}</span>
            ))}
          </div>
        )}

        <div className="between mb">
          <div>
            <p className="tiny muted">想问问再下单？</p>
            <p className="tiny">可以联系商家了解商品与规格</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setChatOpen(true)}>
            <ShoppingBag size={14} /> 联系商家
          </Button>
        </div>

        <h2 className="section-title">
          全部商品
          <span className="more">{products.length} 件</span>
        </h2>
        {products.length === 0 ? (
          <p className="tiny muted">该店铺暂无可展示商品。</p>
        ) : (
          <div className="stack">
            {products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <AgentChatDrawer
        roleType="merchant"
        roleName="商家客服"
        store={store}
        open={chatOpen}
        onClose={() => setChatOpen(false)}
      />
    </div>
  );
}
