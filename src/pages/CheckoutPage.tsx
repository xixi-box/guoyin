import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { CheckoutNotice } from '../components/CheckoutNotice';
import { Button } from '../components/Button';
import { useCart, computeUnitPrice, specLabel } from '../store/cartStore';
import { useOrders } from '../store/orderStore';
import { getProduct, getStore, homepageCoupons } from '../data/mockData';
import { DEFAULT_ADDRESS, SIMULATED_ADDRESSES } from '../data/logistics';
import { formatPrice } from '../utils/money';
import { computeETA, pickFlowByProductType } from '../services/orderService';
import { estimateCaloriesAvoided, estimateItemSavings } from '../services/calorieService';
import type { Coupon, OrderItem, ProductType } from '../types';

const PAYMENT_METHODS = [
  { id: 'wechat', label: '微信支付', icon: '💚' },
  { id: 'alipay', label: '支付宝', icon: '🔵' },
  { id: 'card', label: '银行卡', icon: '💳' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, clear } = useCart();
  const { createOrder } = useOrders();
  const [note, setNote] = useState('');
  const [address, setAddress] = useState(DEFAULT_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState('wechat');
  const [confirming, setConfirming] = useState(false);

  // 解析购物车为订单条目，使用 V2 字段 productTitle / specLabel。
  const orderItems = useMemo<OrderItem[]>(() => {
    const result: OrderItem[] = [];
    for (const item of items) {
      const product = getProduct(item.productId);
      if (product) {
        result.push({
          productId: product.id,
          productTitle: product.title,
          productImage: product.image,
          quantity: item.quantity,
          unitPrice: computeUnitPrice(product, item.selectedSpecs),
          selectedSpecs: item.selectedSpecs,
          specLabel: specLabel(product, item.selectedSpecs),
        });
      }
    }
    return result;
  }, [items]);

  const total = useMemo(
    () => orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [orderItems],
  );

  // 最优可用券：满足门槛且折扣最大的一张（模拟真实电商选券逻辑）。
  const bestCoupon = useMemo<Coupon | null>(() => {
    const eligible = homepageCoupons.filter((c) => total >= c.threshold);
    if (eligible.length === 0) return null;
    return eligible.reduce((best, c) => (c.discount > best.discount ? c : best));
  }, [total]);

  const couponDiscount = bestCoupon?.discount ?? 0;
  const payable = Math.max(0, total - couponDiscount);

  // 订单类型与店铺取自第一个商品（MVP 单订单模型）。
  const firstProduct = orderItems[0] ? getProduct(orderItems[0].productId) : undefined;
  const store = firstProduct ? getStore(firstProduct.storeId) : undefined;
  const productType: ProductType = firstProduct?.type ?? 'takeout';
  const storeName = store?.name ?? '过瘾商城';
  const flow = pickFlowByProductType(productType);

  // 沉浸式统计：商品折扣省钱 + 优惠券抵扣；卡路里按规格估算。
  const savings = useMemo(() => {
    let sum = couponDiscount;
    for (const item of items) {
      const product = getProduct(item.productId);
      if (product) sum += estimateItemSavings(product) * item.quantity;
    }
    return sum;
  }, [items, couponDiscount]);

  const caloriesAvoided = useMemo(() => {
    let sum = 0;
    for (const item of items) {
      const product = getProduct(item.productId);
      if (product) sum += estimateCaloriesAvoided(product, item.selectedSpecs) * item.quantity;
    }
    return sum;
  }, [items]);

  function handleConfirm() {
    if (orderItems.length === 0) return;
    // 沉浸式反馈：跳转前 700ms 显示「本单省下…」提示
    setConfirming(true);
    window.setTimeout(() => {
      const order = createOrder({
        productType,
        storeId: store?.id ?? 'unknown',
        storeName,
        items: orderItems,
        totalPrice: payable,
        note,
        address,
        savings,
        caloriesAvoided,
        paymentMethod,
      });
      clear();
      navigate(`/order/${order.id}`);
    }, 700);
  }

  if (orderItems.length === 0) {
    return (
      <div>
        <PageHeader title="下单确认" showBack />
        <div className="page">
          <div className="empty-state">
            <div className="emoji">🧾</div>
            <p>还没有可下单的商品。</p>
            <Link to="/" className="btn btn--primary mt">去逛逛</Link>
          </div>
        </div>
      </div>
    );
  }

  // 占位 order 用于 computeETA 展示预计送达。
  const placeholderOrder = {
    id: '',
    flow,
    type: productType,
    storeId: store?.id ?? '',
    storeName,
    items: orderItems,
    totalPrice: payable,
    status: (flow === 'takeout' ? 'submitted' : flow === 'express' ? 'paid' : 'submitted') as
      | 'submitted' | 'paid',
    note,
    address,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    timeline: [],
    messages: [],
    etaText: '',
  };
  const etaText = computeETA(placeholderOrder);

  return (
    <div>
      <PageHeader title="下单确认" subtitle={storeName} showBack />
      <div className="page">
        {/* 沉浸式反馈提示 */}
        {confirming && (
          <div className="confirm-toast">
            {savings > 0 && <span>本单为您省下 ¥{savings.toFixed(2)}</span>}
            {caloriesAvoided > 0 && <span> · 少摄入 {caloriesAvoided} 千卡</span>}
          </div>
        )}

        <div className="checkout-section">
          <h2 className="section-title">收货信息</h2>
          <div className="address-list">
            {SIMULATED_ADDRESSES.map((addr) => (
              <button
                key={addr.address}
                type="button"
                className={`card address-item${address === addr.address ? ' address-item--active' : ''}`}
                onClick={() => setAddress(addr.address)}
              >
                <MapPin size={16} color="var(--primary)" />
                <div className="address-item__text">
                  <p className="address-item__head">
                    <span style={{ fontWeight: 600 }}>{addr.name}</span>
                    <span className="tiny muted">{addr.phone}</span>
                    {addr.tag && <span className="address-item__tag">{addr.tag}</span>}
                  </p>
                  <p className="tiny muted">{addr.address}</p>
                </div>
                <span className={`address-item__radio${address === addr.address ? ' address-item__radio--on' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="checkout-section">
          <h2 className="section-title">商品清单</h2>
          <div className="card">
            {orderItems.map((item) => (
              <div key={item.productId + JSON.stringify(item.selectedSpecs)} className="order-summary__item">
                <span className="order-summary__name">
                  {item.productTitle}
                  {item.specLabel && (
                    <span className="tiny muted"> · {item.specLabel}</span>
                  )}
                </span>
                <span className="tiny muted">x{item.quantity}</span>
                <span className="tiny">¥{(item.unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="checkout-section">
          <h2 className="section-title">优惠明细</h2>
          <div className="card checkout-summary">
            <div className="checkout-summary__row">
              <span className="muted">商品金额</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="checkout-summary__row">
              <span className="muted">优惠券</span>
              {couponDiscount > 0 ? (
                <span className="checkout-summary__discount">-¥{couponDiscount}</span>
              ) : (
                <span className="tiny">暂无可用券</span>
              )}
            </div>
            {savings > 0 && (
              <div className="checkout-summary__row checkout-summary__row--highlight">
                <span className="tiny">本单共省</span>
                <span className="tiny">¥{savings.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="checkout-section">
          <h2 className="section-title">配送方式</h2>
          <div className="card checkout-summary">
            <div className="checkout-summary__row">
              <span className="muted">配送方式</span>
              <span className="tiny">
                {flow === 'takeout' ? '外卖配送' : flow === 'express' ? '快递配送' : '在线生效'}
              </span>
            </div>
            <div className="checkout-summary__row">
              <span className="muted">预计送达</span>
              <span className="tiny">{etaText}</span>
            </div>
            <div className="checkout-summary__row">
              <span className="muted">配送费</span>
              <span className="tiny">模拟体验 · 免配送费</span>
            </div>
          </div>
        </div>

        <div className="checkout-section">
          <h2 className="section-title">支付方式</h2>
          <div className="payment-methods">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`card payment-method${paymentMethod === m.id ? ' payment-method--active' : ''}`}
                onClick={() => setPaymentMethod(m.id)}
              >
                <span className="payment-method__icon" aria-hidden>{m.icon}</span>
                <span className="payment-method__label">{m.label}</span>
                <span className={`payment-method__radio${paymentMethod === m.id ? ' payment-method__radio--on' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="checkout-section">
          <h2 className="section-title">订单备注</h2>
          <textarea
            className="field__textarea"
            placeholder="有什么想备注的？例如“放门口即可”"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <CheckoutNotice />

        <div className="checkout-summary mt">
          <div className="checkout-summary__row checkout-summary__row--total">
            <span>合计</span>
            <span className="price">{formatPrice(payable)}</span>
          </div>
        </div>
      </div>

      <div className="sticky-bottom">
        <Button variant="primary" size="block" onClick={handleConfirm} disabled={confirming}>
          {confirming ? '提交中…' : `提交体验订单 · ${formatPrice(payable)}`}
        </Button>
      </div>
    </div>
  );
}
