# 过瘾商城 V2 开发文档

> 交给 TRAE / 编程 Agent 使用。目标是在 V1「可逛模拟商城」基础上升级为更接近真实电商 / 外卖 / 本地生活平台的移动端 H5 Demo。  
> 核心原则：**首页说明这是模拟体验；进入商城后保持沉浸式真实电商体验。AI 不是聊天框，而是商家客服、骑手、快递员、售后、健身顾问等业务角色。**

---

## 0. 本次 V2 修改总目标

请基于已有开发文档继续实现 V2，重点完成以下升级：

1. 商品库大幅扩展：生成 **1500–2000 个商品 / 服务条目**，覆盖外卖、网购、本地生活、会员订阅等主要品类。
2. 商品要更像真实电商商品：支持规格、颜色、容量、套餐、券后价、促销、销量、评价、店铺评分等字段。例如手机商品「晴天 18 Pro Max」需要支持颜色、内存、存储、版本、保障服务等多种选项。
3. 页面风格升级：整体视觉要接近主流电商 / 外卖平台的移动端体验，有搜索栏、促销横幅、优惠券、限时活动、频道宫格、商品瀑布流、底部 Tab、店铺评分、销量、评价等元素。不得使用真实淘宝、京东、美团等品牌 Logo 或商标，但可以借鉴通用电商信息架构。
4. 订单时长真实化：外卖订单显示 30–45 分钟送达；快递订单显示 12–48 小时送达；办卡 / 会员订单即时生效或 1–5 分钟内生效。界面显示真实 ETA，不要几秒钟就完成。
5. 地图和物流更真实：外卖和快递订单都要显示地图 / 路线区域。外卖显示商家、骑手、用户位置和预计送达时间；快递显示仓库、运输中转、配送站、收货地址等节点。
6. 设置页默认模型从「平台体验额度」改为「LongCat-2.0 默认模型」。自定义 API 需要提供测试按钮。
7. 首页必须显示 `Powered by TRAE`。
8. AI 角色回复要更真实，不要玩梗，不要频繁出现“虚拟”“假的”“快乐生成中”等破坏沉浸感的词。只在首页、下单确认页、说明页和用户主动询问真实性时说明边界。
9. 商品图片需要有视觉呈现。优先使用本地生成的 SVG / Canvas / CSS 商品图，不要盗用真实电商商品图，不要热链真实平台图片。

---

## 1. 产品定位修正

### 1.1 产品名称

过瘾商城

### 1.2 V2 一句话定位

一个可以认真逛、认真选、认真下单、认真追踪配送的 AI 沉浸式模拟商城。

### 1.3 用户体验原则

首页和下单确认页必须明确说明：

> 当前平台为模拟消费体验，不产生真实支付、真实发货或真实配送。

但进入商品页、店铺页、客服对话、订单追踪后，必须保持沉浸式体验。不要在每句话里重复“虚拟”“模拟”“假的”。

错误示例：

```text
你的虚拟奶茶正在虚拟制作中，虚拟骑手会虚拟送达。
```

正确示例：

```text
你的芋泥波波奶茶已开始制作，预计 6 分钟后完成。
我已取到餐，预计 32 分钟后送达。
包裹已到达本地配送站，预计明天 18:00 前送达。
```

页面底部或订单说明处可以保留小字：

```text
当前为模拟体验订单，不产生真实交易。
```

---

## 2. 技术选型建议

优先使用以下任一方案：

- Vite + React + TypeScript
- Vite + Vue 3 + TypeScript
- 原生 HTML/CSS/JS 也可，但推荐组件化实现

推荐目录结构：

```text
guoyin-mall/
  package.json
  index.html
  src/
    main.tsx
    App.tsx
    data/
      categories.ts
      stores.ts
      products.ts
      productGenerator.ts
      promotions.ts
      logistics.ts
    services/
      ai/
        aiClient.ts
        mockProvider.ts
        longcatProvider.ts
        customProvider.ts
        prompts.ts
      orderStateMachine.ts
      imageGenerator.ts
    components/
      layout/
      home/
      store/
      product/
      cart/
      order/
      map/
      ai/
      settings/
    pages/
      HomePage.tsx
      CategoryPage.tsx
      StorePage.tsx
      ProductDetailPage.tsx
      CartPage.tsx
      CheckoutPage.tsx
      OrderTrackingPage.tsx
      OrdersPage.tsx
      SettingsPage.tsx
      ProfilePage.tsx
    assets/
      generated/
        products/
        banners/
        stores/
```

---

## 3. 页面视觉升级要求

### 3.1 整体风格

目标不是极简工具站，而是接近真实移动端电商 / 外卖 App 的 H5 页面。

视觉关键词：

- 手机端宽度优先，推荐 390px–430px 宽度适配
- 顶部搜索栏
- 首页活动横幅
- 优惠券横条
- 频道宫格
- 限时秒杀 / 今日特价 / 新人专区
- 商品瀑布流
- 店铺卡片
- 商品卡片
- 底部 Tab 导航
- 订单进度卡片
- 地图配送卡片
- AI 客服悬浮按钮或商品页固定入口

不得直接复制淘宝、京东、美团、饿了么等平台 Logo、品牌名和商标。可以参考通用电商信息结构。

### 3.2 首页必须包含

1. 顶部定位 / 城市区域，例如：`上海 · 模拟体验区`
2. 搜索栏，例如：`搜索奶茶、手机、健身卡、会员...`
3. 首页顶部说明卡片：

```text
过瘾商城 · 模拟消费体验
在这里可以逛店、下单、追踪配送，但不会产生真实支付或真实配送。
```

4. `Powered by TRAE` 标识，建议放在首页顶部说明卡右下角或首页底部。
5. 活动 Banner，例如：
   - 今晚想吃什么
   - 数码焕新节
   - 办卡先体验
   - 会员先试后买
6. 优惠券区域：
   - 满 30 减 8
   - 数码券 1000-80
   - 本地生活 200-30
   - 会员订阅 88 折
7. 频道入口：
   - 外卖
   - 手机数码
   - 电脑办公
   - 服饰鞋包
   - 美妆个护
   - 家电家居
   - 食品饮料
   - 运动户外
   - 本地生活
   - 会员订阅
8. 推荐商品流：
   - 猜你想逛
   - 限时好价
   - 今日热门
   - 深夜专区

### 3.3 商品卡片字段

每张商品卡片至少包含：

```ts
{
  title: string;
  subtitle?: string;
  image: string;
  price: number;
  originalPrice?: number;
  couponText?: string;
  promotionTag?: string;
  salesText: string;       // 例如 月销 3000+ / 2万人加购
  rating: number;          // 4.1–4.9
  storeName: string;
  deliveryText?: string;   // 例如 30分钟达 / 明日达 / 包邮
}
```

### 3.4 店铺页必须包含

- 店铺头图
- 店铺名
- 店铺评分
- 月销量 / 关注人数
- 配送费 / 起送价 / 发货地
- 店铺优惠券
- 商品分类 Tab
- 商品列表
- `联系商家` 或 `问客服` 入口

### 3.5 商品详情页必须包含

- 商品图轮播区域
- 商品标题
- 到手价 / 券后价 / 原价
- 活动标签
- 规格选择
- 保障服务
- 评价摘要
- 店铺信息
- `问客服`
- `加入购物车`
- `立即下单`

---

## 4. 商品库生成要求：1500–2000 个条目

### 4.1 总要求

请不要只写十几个商品。需要在开发阶段自动生成 1500–2000 个商品 / 服务条目，保证商城看起来有规模。

实现方式：

1. 编写 `productGenerator.ts`。
2. 使用固定的品牌词、品类词、型号词、规格词、促销词组合生成商品。
3. 商品生成后保持确定性：同一个 seed 每次生成相同商品，方便演示。
4. 生成商品应尽量像真实商品，但不要使用真实品牌名称，不要伪造真实平台商家。
5. 生成结果可以在运行时生成，也可以导出为静态 `products.ts`。

### 4.2 推荐生成规模

总量建议：1800 个左右。

分布建议：

```text
外卖餐饮：260
手机数码：180
电脑办公：160
家电家居：160
服饰鞋包：180
美妆个护：140
食品饮料：140
运动户外：130
图书文具：110
宠物生活：80
母婴玩具：80
本地生活：160
会员订阅：80
旅行娱乐：80
桌搭潮玩：100
```

合计约 1800 个。

### 4.3 品类结构

商品大类建议：

```ts
const categories = [
  { id: 'takeout', name: '外卖餐饮' },
  { id: 'phone-digital', name: '手机数码' },
  { id: 'computer-office', name: '电脑办公' },
  { id: 'home-appliance', name: '家电家居' },
  { id: 'fashion', name: '服饰鞋包' },
  { id: 'beauty-care', name: '美妆个护' },
  { id: 'food-drink', name: '食品饮料' },
  { id: 'sports-outdoor', name: '运动户外' },
  { id: 'books-stationery', name: '图书文具' },
  { id: 'pet-life', name: '宠物生活' },
  { id: 'mom-baby-toy', name: '母婴玩具' },
  { id: 'local-service', name: '本地生活' },
  { id: 'membership', name: '会员订阅' },
  { id: 'travel-entertainment', name: '旅行娱乐' },
  { id: 'desk-toy', name: '桌搭潮玩' }
];
```

### 4.4 商品 Schema

```ts
export type ProductType =
  | 'takeout'
  | 'physical'
  | 'local_service'
  | 'membership'
  | 'travel'
  | 'digital_service';

export interface ProductSpecOption {
  id: string;
  name: string;
  values: Array<{
    id: string;
    label: string;
    priceDelta?: number;
    stock?: number;
  }>;
}

export interface Product {
  id: string;
  categoryId: string;
  storeId: string;
  type: ProductType;
  title: string;
  subtitle: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  couponText?: string;
  promotionTags: string[];
  image: string;
  images: string[];
  specs: ProductSpecOption[];
  services: string[];
  rating: number;
  reviewCount: number;
  salesText: string;
  deliveryText: string;
  description: string;
  detailBullets: string[];
  createdAt: string;
}
```

### 4.5 手机类商品示例

必须至少生成 30–50 个类似下面这种复杂规格商品。

```ts
{
  id: 'phone_qingtian_18_pro_max',
  categoryId: 'phone-digital',
  storeId: 'store_sky_digital',
  type: 'physical',
  brand: '晴天',
  title: '晴天 18 Pro Max 5G 智能手机',
  subtitle: '旗舰影像芯片｜高刷护眼屏｜全天候续航',
  price: 6999,
  originalPrice: 7599,
  couponText: '领券立减 300',
  promotionTags: ['限时补贴', '12期免息', '以旧换新'],
  image: '/assets/generated/products/phone_qingtian_18_pro_max.svg',
  specs: [
    {
      id: 'color',
      name: '颜色',
      values: [
        { id: 'black', label: '曜石黑' },
        { id: 'silver', label: '月岩银' },
        { id: 'blue', label: '远峰蓝' },
        { id: 'orange', label: '日落橙' }
      ]
    },
    {
      id: 'storage',
      name: '版本',
      values: [
        { id: '12_256', label: '12GB + 256GB', priceDelta: 0 },
        { id: '16_512', label: '16GB + 512GB', priceDelta: 800 },
        { id: '16_1t', label: '16GB + 1TB', priceDelta: 1600 }
      ]
    },
    {
      id: 'service',
      name: '保障服务',
      values: [
        { id: 'none', label: '不需要保障', priceDelta: 0 },
        { id: 'screen', label: '1年碎屏保障', priceDelta: 299 },
        { id: 'care', label: '2年全保服务', priceDelta: 699 }
      ]
    }
  ],
  services: ['7天无理由', '顺丰配送', '12期免息', '价保 7 天'],
  rating: 4.8,
  reviewCount: 18342,
  salesText: '2万人加购',
  deliveryText: '预计明日达',
  description: '一款面向高性能与影像体验用户的旗舰手机。',
  detailBullets: ['高亮度护眼屏', '长续航电池', '旗舰影像模组', '高性能处理器']
}
```

### 4.6 外卖商品示例

```ts
{
  id: 'milk_tea_taro_bobo',
  categoryId: 'takeout',
  storeId: 'store_cloud_milk_tea',
  type: 'takeout',
  title: '芋泥波波奶茶',
  subtitle: '芋泥厚乳｜软糯波波｜可选糖冰',
  price: 18,
  originalPrice: 23,
  couponText: '满 25 减 5',
  promotionTags: ['店铺热卖', '第二杯半价'],
  specs: [
    {
      id: 'sweetness',
      name: '甜度',
      values: [
        { id: 'no', label: '不另外加糖' },
        { id: 'three', label: '三分糖' },
        { id: 'five', label: '五分糖' },
        { id: 'seven', label: '七分糖' }
      ]
    },
    {
      id: 'ice',
      name: '冰量',
      values: [
        { id: 'hot', label: '热饮' },
        { id: 'less', label: '少冰' },
        { id: 'normal', label: '正常冰' }
      ]
    },
    {
      id: 'size',
      name: '规格',
      values: [
        { id: 'medium', label: '中杯', priceDelta: 0 },
        { id: 'large', label: '大杯', priceDelta: 3 }
      ]
    }
  ],
  services: ['30分钟达', '准时宝', '食安封签'],
  rating: 4.7,
  reviewCount: 5288,
  salesText: '月销 3000+',
  deliveryText: '预计 38 分钟送达'
}
```

### 4.7 商品命名要求

使用虚构但真实感强的品牌名：

```text
晴天、星河、山海、云鲸、森屿、北岸、洛川、白塔、临风、银石、暮光、青柚、暖岛、鹿鸣、谷雨、澜庭、松果、沐野、知夏、拾光
```

示例商品名：

```text
晴天 18 Pro Max 5G 智能手机
星河 Book Air 14 轻薄本
山海 X7 主动降噪耳机
云鲸 Mini 投影仪
北岸 75 配列机械键盘
鹿鸣 冰萃拿铁
青柚 芋泥波波奶茶
澜庭 30 天健身体验卡
拾光 视频会员月卡
```

### 4.8 促销字段生成

每个商品随机附带 0–3 个促销标签：

```text
限时补贴
今日好价
新人专享
店铺热卖
满减可用
券后更低
第二件半价
12期免息
以旧换新
会员折扣
周末特惠
深夜专区
```

优惠券示例：

```text
满 30 减 8
满 59 减 12
满 199 减 30
满 1000 减 80
新人券 15 元
会员 88 折
```

---

## 5. 商品图片要求

### 5.1 不要盗用真实图片

不要从淘宝、京东、美团等真实平台抓图，不要直接使用真实品牌商品图。避免版权和商标问题。

### 5.2 推荐方案：本地生成商品图

请实现 `imageGenerator.ts`，根据商品品类生成本地 SVG 图片。

要求：

1. 每个品类至少有 6–12 套视觉模板。
2. 图片应像电商商品图，而不是纯色占位图。
3. 手机类显示手机轮廓、摄像头模组、屏幕渐变。
4. 笔记本类显示电脑轮廓、屏幕和键盘。
5. 耳机类显示耳机或耳机盒轮廓。
6. 外卖类显示杯子、餐盒、汉堡、咖啡杯等图形。
7. 服饰类显示衣服、鞋、包的简化轮廓。
8. 办卡 / 会员类显示卡片、徽章、权益图标。
9. 图片文件放在 `src/assets/generated/products/`。
10. 也可以用运行时 SVG 字符串生成 `data:image/svg+xml`。

### 5.3 MVP 生成策略

为了控制工程量，不要求 1800 个商品每个都有完全不同图片。可以：

- 生成 120–200 张代表性商品 SVG；
- 每个商品按品类、品牌、价格区间映射到其中一张；
- 图片内可以动态写入品牌首字母、系列名、颜色块、促销角标。

---

## 6. 订单时长与状态机真实化

### 6.1 总原则

用户界面显示的订单进度不能太快。外卖要像真实外卖，快递要像真实快递。

但为了比赛演示，可以提供隐藏演示模式：

```text
?demo=1
```

演示模式下可以把真实时间压缩为几十秒，但界面显示的 ETA 仍然是 30–45 分钟或 12–48 小时。正常模式下按真实时间推进。

### 6.2 外卖订单状态

外卖订单预计总时长：30–45 分钟。

状态建议：

```ts
const takeoutFlow = [
  { key: 'submitted', label: '订单已提交', durationMin: 1 },
  { key: 'accepted', label: '商家已接单', durationMin: 2 },
  { key: 'preparing', label: '餐品制作中', durationMin: 12 },
  { key: 'rider_assigned', label: '骑手已接单', durationMin: 3 },
  { key: 'picked_up', label: '骑手已取餐', durationMin: 4 },
  { key: 'delivering', label: '正在送达', durationMin: 16 },
  { key: 'arriving', label: '即将送达', durationMin: 3 },
  { key: 'delivered', label: '订单已送达', durationMin: 0 }
];
```

UI 显示示例：

```text
预计 38 分钟送达
骑手距你 2.4km
商家正在制作餐品
```

### 6.3 快递订单状态

快递订单预计总时长：12–48 小时。

状态建议：

```ts
const expressFlow = [
  { key: 'paid', label: '订单已提交', durationHour: 0.2 },
  { key: 'warehouse', label: '仓库已接单', durationHour: 2 },
  { key: 'packed', label: '商品已打包', durationHour: 3 },
  { key: 'linehaul', label: '运输中', durationHour: 12 },
  { key: 'transfer', label: '到达中转站', durationHour: 8 },
  { key: 'local_station', label: '到达本地配送站', durationHour: 4 },
  { key: 'out_for_delivery', label: '快递员派送中', durationHour: 3 },
  { key: 'delivered', label: '已签收', durationHour: 0 }
];
```

UI 显示示例：

```text
预计明天 18:00 前送达
包裹已到达华东中转中心
快递员将在派送前联系你
```

### 6.4 办卡 / 会员订单状态

办卡 / 会员类可以更快，但不要像假页面一样立刻结束。

建议：1–5 分钟内完成。

```ts
const serviceFlow = [
  { key: 'submitted', label: '订单已提交', durationMin: 0.5 },
  { key: 'reviewing', label: '权益确认中', durationMin: 1 },
  { key: 'activating', label: '正在开通权益', durationMin: 1 },
  { key: 'activated', label: '权益已生效', durationMin: 0 }
];
```

---

## 7. 地图与物流界面

### 7.1 不要求接入真实地图 SDK

不需要真实定位，不需要高德 / 百度 / Google Maps API。请做一个本地模拟地图组件，避免复杂授权和隐私问题。

组件名：`SimulatedMapCard`

### 7.2 外卖地图

外卖地图应展示：

- 商家位置 marker
- 骑手位置 marker
- 用户位置 marker
- 路线 polyline
- 距离，例如 `骑手距你 2.4km`
- ETA，例如 `预计 38 分钟送达`
- 当前状态，例如 `餐品制作中` / `骑手已取餐`

地图可以用 SVG / CSS 实现。

示例结构：

```ts
interface MapPoint {
  id: string;
  label: string;
  x: number; // 0-100
  y: number; // 0-100
  type: 'store' | 'rider' | 'user' | 'warehouse' | 'station' | 'courier';
}
```

### 7.3 快递地图

快递地图应展示：

- 发货仓
- 干线运输
- 中转站
- 本地配送站
- 快递员
- 收货点

UI 可类似物流轨迹 + 小地图组合。

示例：

```text
发货仓 → 华东中转中心 → 上海本地配送站 → 快递员派送中 → 已签收
```

### 7.4 演示效果

地图不要只是静态图。至少要做到：

- 根据订单状态移动骑手 / 快递员 marker
- 路线进度条变化
- ETA 随状态变化
- AI 骑手 / 快递员消息随状态变化

---

## 8. AI 接入 V2：LongCat-2.0 默认模型 + 自定义 API

### 8.1 安全原则

不要把任何真实 API Key 写进前端代码、Markdown 文档、Git 仓库或打包产物中。真实 Key 必须放在本地环境变量或部署平台 Secret 中。

请使用：

```bash
# .env.local，不要提交到 Git
LONGCAT_BASE_URL=https://api.longcat.chat/openai/v1
LONGCAT_MODEL=LongCat-2.0
LONGCAT_API_KEY=在本地填写真实 key
```

`.gitignore` 必须包含：

```text
.env
.env.local
.env.*.local
```

### 8.2 默认模型提供方

设置页不要再写「平台体验额度」。改为：

```text
默认模型：LongCat-2.0
用于生成商家客服、骑手、快递员、售后和顾问回复。
```

### 8.3 LongCat OpenAI-compatible 调用方式

后端代理请求示例：

```bash
curl -X POST https://api.longcat.chat/openai/v1/chat/completions \
  -H "Authorization: Bearer $LONGCAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "LongCat-2.0",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ],
    "max_tokens": 1000
  }'
```

### 8.4 必须通过后端代理调用

不要在浏览器端直接调用 LongCat API。前端只能请求本项目后端接口，例如：

```text
POST /api/ai/chat
POST /api/ai/test
```

后端再读取环境变量调用 LongCat。

如果当前项目只是纯前端 Demo，没有真实后端，则保留两种模式：

1. `mock`：默认可运行，返回本地模拟 AI 回复。
2. `custom`：用户可在设置页填写自定义 Base URL、Model、API Key，并点击测试按钮。自定义 Key 只保存在 localStorage 或 sessionStorage，不上传长期存储。

### 8.5 自定义 API 设置页

设置页字段：

```ts
interface AIConfig {
  provider: 'longcat' | 'custom' | 'mock';
  baseUrl: string;
  model: string;
  apiKey?: string;
  maxTokens: number;
  temperature: number;
}
```

UI 要包含：

- 模式选择：LongCat-2.0 默认模型 / 自定义 OpenAI-compatible API / Mock 演示模式
- Base URL 输入框
- Model 输入框
- API Key 输入框，密码样式显示
- Temperature
- Max Tokens
- `测试连接`按钮
- 测试结果提示：成功 / 失败 / 错误信息

### 8.6 测试按钮逻辑

点击 `测试连接` 时：

1. 使用当前配置向 `/chat/completions` 发起请求。
2. 测试消息：

```text
你是过瘾商城的 AI 连接测试助手。请只回复：连接成功。
```

3. 如果返回内容包含可读文本，则显示：

```text
连接成功：模型已返回响应。
```

4. 如果失败，显示 HTTP 状态码和错误摘要。

### 8.7 AI Provider 伪代码

```ts
export async function callAI(params: {
  role: AgentRole;
  context: AgentContext;
  userMessage: string;
  config: AIConfig;
}): Promise<string> {
  if (config.provider === 'mock') {
    return mockProvider(params);
  }

  const messages = buildMessages(params.role, params.context, params.userMessage);

  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: config.provider,
      baseUrl: config.baseUrl,
      model: config.model,
      apiKey: config.provider === 'custom' ? config.apiKey : undefined,
      messages,
      max_tokens: config.maxTokens,
      temperature: config.temperature
    })
  });

  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data.content;
}
```

---

## 9. AI 角色真实化 Prompt

### 9.1 总 Prompt 原则

所有 AI 角色都必须遵守：

```text
你是过瘾商城中的业务角色，不是通用聊天机器人。
你的回复要像真实电商 / 外卖 / 本地生活平台工作人员。
语气自然、简洁、专业，不要玩梗，不要夸张，不要频繁说“虚拟”“模拟”“假的”。
只有在用户询问是否真实付款、是否真实配送、是否真的能收到商品时，才明确说明：这是模拟体验订单，不产生真实交易。
不要承诺真实发货、真实送达、真实售后。
回复长度控制在 1–3 句话。
必须结合当前商品、店铺、订单状态、规格和物流信息回答。
```

### 9.2 AI 商家客服 Prompt

```text
你是过瘾商城某个店铺的 AI 商家客服。
你需要像真实客服一样回答用户关于商品、规格、价格、优惠、发货、配送、评价的问题。
不要像闲聊机器人，不要长篇解释。
如果用户问商品选择建议，请结合商品参数、用户需求和当前促销回答。
如果用户表现出犹豫，可以给出轻量建议，例如“可以先加入购物车，稍后再决定”，但不要每句话都劝退。
如果用户询问真实性、扣款、配送边界，必须说明这是模拟体验订单，不产生真实支付或真实配送。
```

示例：

```text
用户：晴天 18 Pro Max 哪个版本合适？
客服：如果你主要是日常使用和拍照，12GB+256GB 就够了；如果你经常拍视频或装很多大型应用，可以选 16GB+512GB。现在 512GB 版本有 300 元券，性价比更高。
```

### 9.3 AI 外卖骑手 Prompt

```text
你是过瘾商城外卖订单中的 AI 骑手。
你只回答配送相关问题，例如当前位置、预计送达时间、是否已取餐、是否快到了。
语气要像真实骑手，简短直接。
不要玩梗，不要主动讲大道理。
如果用户问是否真的送到，说明这是模拟体验订单，不产生真实配送。
```

示例：

```text
用户：到哪了？
骑手：我已取到餐，正在往你这边来，当前距离约 2.1 公里，预计 18 分钟左右送达。
```

### 9.4 AI 快递员 Prompt

```text
你是过瘾商城快递订单中的 AI 快递员。
你负责解释物流节点、预计送达时间、派送状态、签收位置。
回复要像真实快递员或物流客服。
不要承诺真实配送。如果用户问是否真的有包裹，说明这是模拟体验订单。
```

示例：

```text
用户：今天能到吗？
快递员：目前包裹已到达本地配送站，预计今天 18:00 前派送。派送前会更新状态。
```

### 9.5 AI 售后 Prompt

```text
你是过瘾商城的 AI 售后助手。
你不负责真实退款或真实售后，而是帮助用户复盘本次订单体验。
语气要像平台客服，不要像心理咨询师。
可以帮助用户判断这次下单是刚需、奖励型消费、新鲜感消费，还是身份想象型消费。
建议要轻，不要说教。
```

示例：

```text
用户：我还是想买这个键盘。
售后：可以把它加入明日提醒。如果明天你仍然觉得它能明显提升使用体验，再考虑真实购买会更稳妥。
```

### 9.6 AI 健身顾问 Prompt

```text
你是过瘾商城本地生活频道中的 AI 健身顾问。
你回答健身卡、课程、训练计划、办卡周期相关问题。
不要过度推销年卡。优先建议用户从体验卡、月卡、低频训练开始。
如果用户询问是否真实开卡，说明这是模拟体验订单。
```

示例：

```text
用户：我直接办年卡可以吗？
顾问：如果你之前没有稳定训练习惯，建议先从月卡或 10 次卡开始。等每周能稳定去 2 次以上，再考虑年卡更合适。
```

---

## 10. 促销与活动系统

### 10.1 首页促销模块

必须实现至少 4 个促销区块：

1. 限时好价
2. 新人专区
3. 深夜想吃
4. 数码焕新

### 10.2 商品级促销

商品卡片和详情页展示：

- 券后价
- 原价划线
- 满减券
- 免息标签
- 店铺活动
- 月销 / 加购人数

### 10.3 店铺级促销

店铺页展示：

- 店铺满减
- 配送费优惠
- 新客立减
- 第二件半价
- 套餐专区

---

## 11. 购物车与下单

### 11.1 购物车要求

购物车必须支持：

- 多商品
- 商品规格展示
- 数量调整
- 优惠券选择
- 价格计算
- 店铺分组
- 清空购物车

### 11.2 下单确认页

下单页必须显示：

- 收货信息：使用模拟地址，例如 `上海市 浦东新区 模拟体验区 88 号`
- 商品清单
- 优惠明细
- 配送方式
- 预计送达时间
- 订单金额
- 页面底部醒目提示：

```text
本订单为模拟体验订单，不产生真实支付、真实发货或真实配送。
```

按钮文案：

```text
提交体验订单
```

不要写 `立即支付`。

---

## 12. 订单记录与复盘

订单记录页要像真实商城：

- 全部
- 待送达
- 已完成
- 已取消
- 售后 / 复盘

每个订单卡片包含：

- 店铺名
- 商品缩略图
- 商品数量
- 订单状态
- 预计送达 / 已完成时间
- 金额
- 按钮：查看进度 / 联系客服 / 再来一单 / 售后复盘

复盘页可以展示：

```text
本次体验订单金额：￥38.00
实际支付：￥0.00
体验类型：外卖奖励型消费
建议：如果 20 分钟后仍想购买，可以再考虑真实消费。
```

注意：复盘不要出现在每个流程节点，只在订单完成后或用户主动进入售后时出现。

---

## 13. Mock 数据与真实感细节

### 13.1 地址

使用模拟地址，不要获取真实定位：

```text
上海市 浦东新区 模拟体验区 88 号
上海市 杨浦区 学习生活区 12 号
上海市 闵行区 晚风街 66 号
```

### 13.2 店铺名

虚构但真实感强：

```text
青柚奶茶铺
北岸数码旗舰店
星河电脑办公
鹿鸣轻食厨房
澜庭健身中心
拾光会员中心
云边生活超市
森屿家居馆
白塔美妆个护
松果宠物生活
```

### 13.3 评价内容

生成 5–20 条短评价模板，例如：

```text
包装挺好，和页面描述一致。
客服回复比较快，规格解释清楚。
送达时间在预期内，整体体验不错。
价格比平时低一点，领券后更合适。
外观挺喜欢，先加入收藏了。
```

不要生成过度夸张、明显假的评价。

---

## 14. 首页 Powered by TRAE

首页必须可见：

```text
Powered by TRAE
```

推荐位置：

- 首页顶部说明卡右下角
- 或首页底部页脚

样式建议：小号字体、半透明、但清晰可见。

---

## 15. 禁止事项

1. 不要把首页做成大 Chatbox。
2. 不要只生成几十个商品。
3. 不要在客服 / 骑手 / 物流文案里反复写“虚拟”“假的”。
4. 不要几秒钟完成外卖和快递订单。
5. 不要使用真实淘宝、京东、美团、饿了么等 Logo。
6. 不要盗用真实商品图。
7. 不要把真实 API Key 写入代码仓库或前端包。
8. 不要接入真实支付。
9. 不要承诺真实发货、真实配送或真实售后。
10. 不要让 AI 脱离当前商品 / 订单上下文胡乱回答。

---

## 16. 验收标准

完成后至少满足：

1. 首页像一个真实移动端商城，有搜索、促销、频道、商品流、Powered by TRAE。
2. 商品库数量达到 1500–2000 个。
3. 至少 15 个大品类可浏览。
4. 手机类商品支持多规格选择，例如颜色、存储、保障服务。
5. 外卖类商品支持甜度、冰量、规格、加料等选项。
6. 购物车可添加多个商品，并能计算价格。
7. 下单确认页明确提示模拟体验边界。
8. 外卖订单显示 30–45 分钟 ETA，并有地图。
9. 快递订单显示 12–48 小时 ETA，并有物流地图 / 节点。
10. AI 商家客服能结合商品回答。
11. AI 骑手 / 快递员能结合订单状态回答。
12. 设置页显示 LongCat-2.0 默认模型。
13. 自定义 API 支持 Base URL、Model、API Key、测试连接按钮。
14. Mock 模式下无 API Key 也能完整演示。
15. 所有流程内文案保持沉浸式，不频繁出现“虚拟”。

---

## 17. 给 TRAE 的单次开发 Prompt

可以直接把下面这段发给 TRAE：

```text
请严格按照《过瘾商城 V2 开发文档》实现一个移动端 H5 Demo。

目标是做一个接近真实淘宝/京东/外卖平台体验的模拟商城，而不是聊天机器人。

重点要求：
1. 首页像真实商城：首页搜索栏、促销 Banner、优惠券、频道入口、商品瀑布流、底部 Tab，并显示 Powered by TRAE。
2. 商品库必须生成 1500–2000 个商品，覆盖外卖、手机数码、电脑办公、家电家居、服饰鞋包、美妆个护、食品饮料、运动户外、本地生活、会员订阅等品类。
3. 商品要有规格、优惠、销量、评价、店铺、促销标签。例如手机“晴天 18 Pro Max”需要支持颜色、存储、保障服务等规格。
4. 商品图片用本地生成 SVG / Canvas，不要盗用真实平台图片。
5. 用户可以进店、看商品详情、选规格、加购物车、下体验订单。
6. 首页和下单页说明这是模拟体验；商品页、客服、订单页保持沉浸式，不要反复说“虚拟”。
7. 外卖订单显示 30–45 分钟送达，快递订单显示 12–48 小时送达，并且都要有模拟地图/物流路线。
8. AI 只作为商家客服、骑手、快递员、售后、健身顾问等业务角色出现，不要做成首页 Chatbox。
9. 设置页默认模型为 LongCat-2.0，支持自定义 OpenAI-compatible API，并提供测试连接按钮。
10. 不要把任何真实 API Key 写入代码。使用 .env.local 或设置页输入。
11. 必须保留 Mock 模式，保证没有 API Key 也可以完整演示。

请先实现可运行版本，再逐步优化视觉和数据规模。完成后给出运行命令、主要文件说明、已实现功能清单和未完成项。
```

---

## 18. 建议开发顺序

1. 搭建项目和移动端布局。
2. 实现首页视觉：搜索、Banner、优惠券、频道、商品流、Powered by TRAE。
3. 实现商品生成器，生成 1500–2000 个商品。
4. 实现商品图片生成器。
5. 实现店铺页和商品详情页。
6. 实现规格选择和购物车。
7. 实现下单确认页。
8. 实现订单状态机，区分外卖、快递、办卡、会员。
9. 实现模拟地图组件。
10. 实现 AI Mock Provider。
11. 实现 LongCat Provider 和自定义 API 设置页测试按钮。
12. 优化 AI 角色 Prompt。
13. 做最终视觉打磨和验收。

---

## 19. 备注：关于真实 API Key

开发时请把真实 Key 放到 `.env.local`：

```bash
LONGCAT_API_KEY=你的真实 key
```

不要写进本文档，不要提交到 Git，不要出现在前端打包产物里。

