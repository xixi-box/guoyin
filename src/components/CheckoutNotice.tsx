// 开发文档第 10.4 节：下单确认页必须展示的边界提示。
export function CheckoutNotice() {
  return (
    <div className="checkout-notice">
      <p className="checkout-notice__title">下单前说明</p>
      <p className="checkout-notice__text">
        本订单仅用于模拟体验，不产生真实支付、真实发货或真实配送。
      </p>
    </div>
  );
}
