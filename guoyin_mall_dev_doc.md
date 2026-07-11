# 过瘾商城 H5 开发文档

> 交给 TRAE / 编程 Agent 使用。目标是先完成一个可运行、可演示、可提交比赛初赛的移动端 H5 Demo。  
> 核心原则：这是一个“可以认真逛”的模拟商城，不是 Chatbot。AI 只作为商城流程中的服务角色出现。

---

## 0. 给 TRAE 的总任务指令

请基于本文档实现一个移动端 H5 项目，项目名为 **过瘾商城**。

它是一个沉浸式模拟消费商城。用户可以像逛真实商城一样浏览外卖、网购、办卡、会员等频道，进入店铺，查看商品，加入购物车，提交体验订单，查看订单进度，并在具体业务位置与 AI 商家客服、AI 骑手、AI 快递员、AI 售后、AI 健身顾问等角色对话。

注意：不要把产品做成一个聊天机器人，也不要把首页做成一个大 Chatbox。  
首页应该是商城首页，主行为是浏览、挑选、下单、追踪订单。AI 是嵌入式服务角色。

请优先完成前端可运行 Demo。AI 接口可以先实现 mock 模式，再预留 OpenAI-compatible API 接入配置。不得内置任何真实 API Key。

---

## 1. 产品定位

### 1.1 产品名称

过瘾商城

### 1.2 一句话定位

一个可以认真逛、认真选、认真下单的 AI 沉浸式模拟消费商城。

### 1.3 核心用户感受

用户进入后应感觉自己在逛一个完整的生活服务商城，而不是在玩一个粗糙的假页面。

用户可以：

- 逛频道
- 进店铺
- 看商品
- 选规格
- 加购物车
- 问客服
- 下订单
- 看进度
- 联系骑手/快递员
- 收货/开箱/办卡成功
- 查看订单记录
- 进行轻量复盘

### 1.4 核心边界

这是模拟体验订单，不产生真实交易。  
但“模拟”提示只在关键边界出现：

- 首页顶部或说明卡片
- 下单确认页
- 设置/说明页
- 用户询问“这是真的吗”“会送到吗”“会扣钱吗”等边界问题时

进入商品页、客服对话、订单进度后，文案要保持沉浸式，不要反复出现“虚拟”“假的”“模拟”等字眼。

错误示例：

> 你的虚拟奶茶正在虚拟制作中，虚拟骑手马上虚拟送达。

正确示例：

> 你的芋泥波波奶茶已开始制作，预计 6 分钟后完成。  
> 我已取到餐，预计 3 分钟后送达。

页面底部可以保留小字提示：

> 当前为模拟体验订单，不产生真实交易。

---

## 2. 项目目标

### 2.1 初赛 MVP 目标

实现一个可部署、可体验的移动端 H5 Demo，至少包含以下闭环：

1. 用户进入商城首页。
2. 用户选择一个频道。
3. 用户进入店铺。
4. 用户查看商品详情。
5. 用户联系 AI 商家客服。
6. 用户加入购物车或直接下单。
7. 用户确认体验订单。
8. 用户进入订单追踪页。
9. 订单状态自动推进。
10. 用户联系 AI 骑手/快递员/服务顾问。
11. 订单完成。
12. 用户查看订单结果卡片。
13. 用户进入订单记录页查看历史订单。

### 2.2 推荐优先实现的频道

MVP 只需要实现 4 个频道，但每个频道不必过大：

1. 外卖：奶茶、炸鸡、咖啡、夜宵。
2. 网购：耳机、键盘、手机壳、桌搭灯。
3. 办卡：健身月卡、瑜伽体验卡、理发储值卡。
4. 会员：学习会员、视频会员、AI 工具会员。

### 2.3 非目标

第一版不要做：

- 真实支付
- 真实地图
- 真实定位
- 真实配送
- 真实商家入驻
- 真实用户登录
- 后台管理系统
- 多端同步
- 复杂推荐系统
- 复杂数据库
- 小程序审核发布

---

## 3. 技术栈建议

### 3.1 推荐技术栈

优先使用：

- Vite
- React
- TypeScript
- CSS Modules 或普通 CSS
- localStorage
- Mock AI Provider
- 可选：lucide-react 图标库
- 可选：framer-motion 动效库

如果为了加快开发，也可以使用纯 HTML/CSS/JS，但建议用 React，因为页面状态和订单状态机会更清晰。

### 3.2 项目运行要求

请保证以下命令可用：

```bash
npm install
npm run dev
npm run build
```

### 3.3 部署要求

生成静态站点即可。  
最终 `dist/` 可以部署到 Vercel、Netlify、GitHub Pages 或直接作为 HTML Demo 展示。

---

## 4. 信息架构

### 4.1 页面列表

必须实现：

1. `/`：商城首页
2. `/category/:categoryId`：频道页
3. `/store/:storeId`：店铺页
4. `/product/:productId`：商品详情页
5. `/cart`：购物车页
6. `/checkout`：下单确认页
7. `/order/:orderId`：订单追踪页
8. `/orders`：订单记录页
9. `/settings`：设置页

可以使用 React Router。  
如果不使用路由，也可以用 SPA 状态切换，但 URL 路由更清楚。

### 4.2 页面说明

#### 首页

目标：让用户感觉这是一个完整商城，而不是聊天工具。

内容：

- 顶部 Logo：过瘾商城
- 副标题：认真逛，轻松下单
- 小提示卡片：当前为模拟体验商城，不产生真实支付或配送
- 搜索框：搜索店铺、商品
- 频道入口：外卖、网购、办卡、会员
- 推荐店铺
- 今日热门
- 底部导航：首页、订单、设置

首页只需要一次明确说明“模拟体验”。不要满屏写“虚拟”。

#### 频道页

内容：

- 频道标题
- 频道说明
- 店铺列表
- 商品推荐
- 筛选标签

例如外卖频道：

- 奶茶
- 炸鸡
- 咖啡
- 夜宵
- 甜品

#### 店铺页

内容：

- 店铺头图
- 店铺名称
- 评分、月售、配送时间
- 店铺公告
- 商品分类
- 商品列表
- “联系商家”按钮

店铺页应该像真实外卖/商城页面。

#### 商品详情页

内容：

- 商品图或渐变图卡
- 商品名称
- 价格
- 标签
- 规格选择
- 商品说明
- 用户评价
- “联系客服”按钮
- “加入购物车”
- “立即下单”

#### 购物车页

内容：

- 商品列表
- 数量调整
- 删除商品
- 总价
- 去下单按钮

#### 下单确认页

这是第二个必须明确边界的页面。

内容：

- 收货信息：可以用默认模拟地址，例如“体验地址 · 3 号楼门口”
- 商品列表
- 订单金额
- 订单备注
- 明确提示：本订单为模拟体验订单，不产生真实交易
- 确认下单按钮

#### 订单追踪页

内容：

- 订单状态卡片
- 订单时间线
- AI 角色消息流
- 联系骑手/快递员/顾问按钮
- 联系商家/客服按钮
- 订单商品卡片
- 底部小字提示：当前为模拟体验订单，不产生真实交易

订单状态应自动推进。  
用户停留在页面时，每隔几秒推进一次状态，并生成对应消息。

#### 订单记录页

内容：

- 历史订单列表
- 订单状态
- 商品名称
- 金额
- 时间
- 再来一单
- 查看详情

#### 设置页

内容：

- AI 模式
  - Mock 演示模式
  - 平台体验额度
  - 自定义 API
- API Base URL
- API Key
- Model Name
- 清空本地数据
- 产品说明

注意：API Key 只能存 localStorage，不要上传服务端。Demo 阶段不要内置真实 Key。

---

## 5. 视觉与交互原则

### 5.1 移动端优先

页面最大宽度建议：

```css
max-width: 430px;
margin: 0 auto;
```

电脑浏览时居中显示手机页面。

### 5.2 风格关键词

- 生活服务 App
- 干净
- 轻量
- 有真实商城感
- 不要太二次元
- 不要太赛博朋克
- 不要太像玩梗页面

### 5.3 色彩建议

推荐主色：

- 橙色系：消费、生活服务、外卖感
- 辅助色：浅灰、白色、黑色文字
- 状态色：绿色表示完成，蓝色表示配送中，灰色表示待处理

示例：

```css
--primary: #ff7a1a;
--primary-light: #fff1e6;
--text-main: #1f2937;
--text-sub: #6b7280;
--border: #eeeeee;
--bg: #f7f7f8;
--card: #ffffff;
```

### 5.4 沉浸式文案规则

流程内避免反复使用：

- 虚拟
- 假的
- 不是真的
- 模拟配送中

只在边界提示使用：

- 模拟体验订单
- 不产生真实交易
- 不真实配送

商城内部用真实平台语气：

- 商家已接单
- 商品准备中
- 骑手已取餐
- 包裹配送中
- 订单已送达
- 确认收货
- 申请售后
- 联系客服

---

## 6. 数据模型

### 6.1 Category

```ts
type Category = {
  id: string;
  name: string;
  icon: string;
  slogan: string;
  description: string;
};
```

### 6.2 Store

```ts
type Store = {
  id: string;
  categoryId: string;
  name: string;
  cover: string;
  rating: number;
  monthlySales: number;
  deliveryTime: string;
  announcement: string;
  tags: string[];
};
```

### 6.3 Product

```ts
type Product = {
  id: string;
  storeId: string;
  categoryId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  tags: string[];
  specs: ProductSpec[];
  reviews: Review[];
};
```

### 6.4 ProductSpec

```ts
type ProductSpec = {
  id: string;
  name: string;
  options: string[];
};
```

### 6.5 Review

```ts
type Review = {
  id: string;
  userName: string;
  rating: number;
  content: string;
};
```

### 6.6 CartItem

```ts
type CartItem = {
  productId: string;
  quantity: number;
  selectedSpecs: Record<string, string>;
};
```

### 6.7 Order

```ts
type Order = {
  id: string;
  type: 'food' | 'shopping' | 'card' | 'membership';
  storeId: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineItem[];
  messages: AgentMessage[];
};
```

### 6.8 OrderStatus

```ts
type OrderStatus =
  | 'created'
  | 'accepted'
  | 'preparing'
  | 'picked_up'
  | 'delivering'
  | 'arriving'
  | 'completed';
```

不同频道可以映射不同文案。  
例如外卖 `picked_up` 显示“骑手已取餐”；网购显示“包裹已出库”；办卡显示“权益已开通”。

### 6.9 AgentMessage

```ts
type AgentMessage = {
  id: string;
  roleType: 'merchant' | 'rider' | 'courier' | 'customer_service' | 'fitness_consultant' | 'after_sales' | 'system';
  roleName: string;
  content: string;
  createdAt: string;
};
```

### 6.10 AIConfig

```ts
type AIConfig = {
  mode: 'mock' | 'platform' | 'custom';
  apiBaseUrl?: string;
  apiKey?: string;
  model?: string;
};
```

---

## 7. 初始数据设计

请在 `src/data/mockData.ts` 中写入固定数据。

### 7.1 Categories

```ts
export const categories = [
  {
    id: 'food',
    name: '外卖',
    icon: '🥤',
    slogan: '想点点什么',
    description: '奶茶、炸鸡、咖啡、夜宵，都可以先逛一圈。'
  },
  {
    id: 'shopping',
    name: '网购',
    icon: '📦',
    slogan: '想买点什么',
    description: '耳机、键盘、桌搭、数码小物，先体验挑选和开箱。'
  },
  {
    id: 'card',
    name: '办卡',
    icon: '💪',
    slogan: '想开始改变',
    description: '健身、瑜伽、理发、美甲，先体验办卡流程。'
  },
  {
    id: 'membership',
    name: '会员',
    icon: '🎬',
    slogan: '想开个会员',
    description: '学习、视频、阅读、AI 工具，先看看自己是否真的需要。'
  }
];
```

### 7.2 Stores

至少实现 8 个店铺。

```ts
export const stores = [
  {
    id: 'cloud-tea',
    categoryId: 'food',
    name: '云端奶茶铺',
    cover: 'gradient-orange',
    rating: 4.8,
    monthlySales: 2314,
    deliveryTime: '约 28 分钟',
    announcement: '今日推荐：芋泥波波奶茶，甜度可选。',
    tags: ['奶茶', '甜品', '下午茶']
  },
  {
    id: 'night-chicken',
    categoryId: 'food',
    name: '凌晨炸鸡社',
    cover: 'gradient-red',
    rating: 4.7,
    monthlySales: 1860,
    deliveryTime: '约 32 分钟',
    announcement: '夜宵时间，建议适量点单。',
    tags: ['炸鸡', '夜宵', '小食']
  },
  {
    id: 'digital-store',
    categoryId: 'shopping',
    name: '认真数码铺',
    cover: 'gradient-blue',
    rating: 4.9,
    monthlySales: 982,
    deliveryTime: '预计明日达',
    announcement: '桌面升级专区已上新。',
    tags: ['数码', '桌搭', '效率']
  },
  {
    id: 'desk-life',
    categoryId: 'shopping',
    name: '桌面生活研究所',
    cover: 'gradient-purple',
    rating: 4.8,
    monthlySales: 765,
    deliveryTime: '预计 2 日达',
    announcement: '适合学习和办公桌面的轻升级。',
    tags: ['桌搭', '灯具', '收纳']
  },
  {
    id: 'fit-start',
    categoryId: 'card',
    name: '过瘾健身房',
    cover: 'gradient-green',
    rating: 4.6,
    monthlySales: 530,
    deliveryTime: '立即开通',
    announcement: '建议先从月卡开始，不急着办年卡。',
    tags: ['健身', '月卡', '私教']
  },
  {
    id: 'yoga-room',
    categoryId: 'card',
    name: '慢慢瑜伽室',
    cover: 'gradient-pink',
    rating: 4.7,
    monthlySales: 410,
    deliveryTime: '立即预约',
    announcement: '体验课适合第一次尝试。',
    tags: ['瑜伽', '放松', '体验课']
  },
  {
    id: 'study-member',
    categoryId: 'membership',
    name: '学习会员中心',
    cover: 'gradient-indigo',
    rating: 4.8,
    monthlySales: 1200,
    deliveryTime: '立即开通',
    announcement: '先想清楚自己要学什么，再选择会员。',
    tags: ['学习', '课程', '效率']
  },
  {
    id: 'video-member',
    categoryId: 'membership',
    name: '周末影音会员',
    cover: 'gradient-cyan',
    rating: 4.5,
    monthlySales: 2100,
    deliveryTime: '立即开通',
    announcement: '适合周末放松，不建议重复订阅。',
    tags: ['视频', '娱乐', '订阅']
  }
];
```

### 7.3 Products

每个店铺至少 3 个商品。  
总计至少 24 个商品。  
商品字段参考数据模型。

示例：

```ts
export const products = [
  {
    id: 'milk-tea-taro',
    storeId: 'cloud-tea',
    categoryId: 'food',
    name: '芋泥波波奶茶',
    price: 18,
    originalPrice: 22,
    image: 'gradient-taro',
    description: '芋泥、珍珠与奶茶的经典组合，适合下午或晚上想奖励自己的时候。',
    tags: ['热销', '甜度可选', '经典款'],
    specs: [
      { id: 'sweetness', name: '甜度', options: ['三分糖', '五分糖', '七分糖', '正常糖'] },
      { id: 'temperature', name: '温度', options: ['去冰', '少冰', '常温', '热'] }
    ],
    reviews: [
      { id: 'r1', userName: '想喝点甜的', rating: 5, content: '芋泥很足，适合想放松的时候。' },
      { id: 'r2', userName: '今天不加班', rating: 4, content: '七分糖刚好，口感比较满足。' }
    ]
  }
];
```

---

## 8. 订单状态机

### 8.1 外卖订单状态

```ts
const foodStatusFlow = [
  { status: 'created', label: '订单已提交', messageRole: 'system' },
  { status: 'accepted', label: '商家已接单', messageRole: 'merchant' },
  { status: 'preparing', label: '商品制作中', messageRole: 'merchant' },
  { status: 'picked_up', label: '骑手已取餐', messageRole: 'rider' },
  { status: 'delivering', label: '正在配送', messageRole: 'rider' },
  { status: 'arriving', label: '即将送达', messageRole: 'rider' },
  { status: 'completed', label: '订单已送达', messageRole: 'system' }
];
```

### 8.2 网购订单状态

```ts
const shoppingStatusFlow = [
  { status: 'created', label: '订单已提交', messageRole: 'system' },
  { status: 'accepted', label: '商家已确认', messageRole: 'customer_service' },
  { status: 'preparing', label: '商品备货中', messageRole: 'customer_service' },
  { status: 'picked_up', label: '包裹已出库', messageRole: 'courier' },
  { status: 'delivering', label: '运输中', messageRole: 'courier' },
  { status: 'arriving', label: '派送中', messageRole: 'courier' },
  { status: 'completed', label: '订单已签收', messageRole: 'system' }
];
```

### 8.3 办卡订单状态

```ts
const cardStatusFlow = [
  { status: 'created', label: '申请已提交', messageRole: 'system' },
  { status: 'accepted', label: '顾问已确认', messageRole: 'fitness_consultant' },
  { status: 'preparing', label: '权益配置中', messageRole: 'fitness_consultant' },
  { status: 'picked_up', label: '课程计划已生成', messageRole: 'fitness_consultant' },
  { status: 'delivering', label: '待首次打卡', messageRole: 'fitness_consultant' },
  { status: 'arriving', label: '开卡提醒', messageRole: 'fitness_consultant' },
  { status: 'completed', label: '会员卡已开通', messageRole: 'system' }
];
```

### 8.4 会员订单状态

```ts
const membershipStatusFlow = [
  { status: 'created', label: '订单已提交', messageRole: 'system' },
  { status: 'accepted', label: '权益已确认', messageRole: 'customer_service' },
  { status: 'preparing', label: '账号配置中', messageRole: 'customer_service' },
  { status: 'picked_up', label: '权益同步中', messageRole: 'customer_service' },
  { status: 'delivering', label: '待生效', messageRole: 'customer_service' },
  { status: 'arriving', label: '即将开通', messageRole: 'customer_service' },
  { status: 'completed', label: '会员已开通', messageRole: 'system' }
];
```

### 8.5 自动推进规则

订单创建后，进入订单追踪页。  
每 3 到 5 秒推进一个状态。  
推进状态时追加一条角色消息。

示例伪代码：

```ts
function advanceOrder(order: Order) {
  const flow = getStatusFlow(order.type);
  const currentIndex = flow.findIndex(item => item.status === order.status);
  const next = flow[currentIndex + 1];

  if (!next) return order;

  return {
    ...order,
    status: next.status,
    updatedAt: new Date().toISOString(),
    timeline: [
      ...order.timeline,
      {
        status: next.status,
        label: next.label,
        time: new Date().toISOString()
      }
    ],
    messages: [
      ...order.messages,
      generateMessageForStatus(order, next)
    ]
  };
}
```

---

## 9. AI 角色设计

### 9.1 AI 不是主入口

产品中不要出现一个全局大聊天框作为主入口。  
AI 入口只出现在业务动作里：

- 商品页：联系客服
- 店铺页：联系商家
- 订单页：联系骑手/快递员/顾问
- 完成页：售后复盘
- 设置页：AI 模式配置

### 9.2 AI Provider 接口

请设计统一接口：

```ts
type GenerateAgentReplyParams = {
  roleType: AgentMessage['roleType'];
  store?: Store;
  product?: Product;
  order?: Order;
  userMessage: string;
  conversationHistory: AgentMessage[];
};

type AIProvider = {
  generateAgentReply(params: GenerateAgentReplyParams): Promise<string>;
  generateStatusMessage(params: {
    roleType: AgentMessage['roleType'];
    order: Order;
    status: OrderStatus;
  }): Promise<string>;
};
```

### 9.3 Mock Provider

MVP 默认使用 mock provider。  
根据 roleType、商品、订单状态返回模板化消息。

示例：

```ts
const mockReplies = {
  merchant: [
    '这款今天点的人比较多，口感会更偏满足感。',
    '如果你想清爽一点，可以选少糖或少冰。',
    '预计制作时间 6 分钟左右。'
  ],
  rider: [
    '我已取到餐，正在前往你的地址。',
    '还有大约 500 米，预计 3 分钟后送达。',
    '我快到了，可以留意一下门口。'
  ],
  courier: [
    '包裹已到达配送站，预计今天送达。',
    '我正在派送中，稍后会送到你的地址。',
    '包裹已放到门口，请及时查看。'
  ],
  fitness_consultant: [
    '如果是第一次开始，建议先从月卡或体验课开始。',
    '目标不用设太满，每周 2 次会更容易坚持。',
    '不建议一上来就办长期卡，可以先观察一周。'
  ],
  after_sales: [
    '你可以先把它加入明日再看清单。',
    '如果过一会儿仍然想要，再考虑是否真实购买。',
    '这次体验更像是想获得下单过程的满足感。'
  ]
};
```

### 9.4 Custom API Provider

设置页允许用户输入：

- API Base URL
- API Key
- Model

兼容 OpenAI Chat Completions 风格接口即可。  
不要在代码中写死真实 Key。

示例请求结构：

```ts
await fetch(`${apiBaseUrl}/chat/completions`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...historyMessages,
      { role: 'user', content: userMessage }
    ],
    temperature: 0.7
  })
});
```

如果接口失败，自动 fallback 到 mock provider，并提示：

> 当前 AI 服务暂不可用，已切换为本地演示回复。

### 9.5 System Prompt 统一规则

每个 AI 角色都必须遵守：

```text
你是“过瘾商城”中的服务角色。你不是通用聊天机器人。
你的回复应符合当前角色身份、店铺、商品和订单状态。
除非用户直接询问真实性、支付、配送、地址、退款等边界问题，否则不要反复强调“模拟”“虚拟”“假的”等词。
正常情况下，请使用接近真实生活服务平台的自然语气，让用户获得沉浸式体验。
当用户询问是否真的扣款、是否真的配送、是否真实购买时，必须明确说明：当前为模拟体验订单，不产生真实交易、真实发货或真实配送。
回复要简短，通常 1 到 3 句话。
不要编造真实品牌、真实商家、真实快递单号、真实支付结果。
```

### 9.6 商家客服 Prompt

```text
你是店铺的 AI 商家客服。
你的任务是回答用户关于商品口味、规格、适合场景、价格、评价、下单建议的问题。
你可以提供轻度建议，但不要强行劝退用户。
如果用户问“我真的需要买吗”，可以建议用户先加入心愿单或明天再决定。
语气像真实客服，简洁、自然、有服务感。
```

### 9.7 骑手 Prompt

```text
你是外卖订单中的 AI 骑手。
你的任务是根据订单状态回复配送进度。
语气简短、自然，像真实骑手消息。
不要每句话都强调模拟。
如果用户问你是否真的会送到，说明当前为模拟体验订单，不产生真实配送。
```

### 9.8 快递员 Prompt

```text
你是网购订单中的 AI 快递员。
你的任务是根据订单状态回复包裹进度、派送提醒和签收消息。
语气像真实快递员，简短直接。
不要编造真实快递单号。
如果用户问是否真的发货，说明当前为模拟体验订单，不产生真实发货。
```

### 9.9 健身顾问 Prompt

```text
你是办卡场景中的 AI 健身顾问。
你的任务是回答用户关于月卡、体验卡、训练计划、是否适合办卡的问题。
你可以适度提醒用户不要第一次就冲长期卡。
语气专业、克制，不要鸡血，不要过度销售。
```

### 9.10 售后复盘 Prompt

```text
你是订单完成后的 AI 售后复盘助手。
你的任务不是办理真实退款，而是帮助用户复盘本次消费体验。
你需要判断用户更像是即时奖励、拥有幻想、自律幻想、无聊消遣，还是确有需求。
回复要友好、克制，不要说教。
可以建议用户加入“明天再买”清单。
```

---

## 10. 组件设计

建议组件结构：

```text
src/
  App.tsx
  main.tsx
  styles/
    global.css
    variables.css
  data/
    mockData.ts
  types/
    index.ts
  utils/
    money.ts
    time.ts
    id.ts
  services/
    ai/
      AIProvider.ts
      mockProvider.ts
      customProvider.ts
      prompts.ts
    orderService.ts
    storageService.ts
  store/
    cartStore.ts
    orderStore.ts
    settingsStore.ts
  pages/
    HomePage.tsx
    CategoryPage.tsx
    StorePage.tsx
    ProductPage.tsx
    CartPage.tsx
    CheckoutPage.tsx
    OrderPage.tsx
    OrdersPage.tsx
    SettingsPage.tsx
  components/
    AppShell.tsx
    BottomNav.tsx
    CategoryGrid.tsx
    StoreCard.tsx
    ProductCard.tsx
    ProductSpecs.tsx
    CartItemRow.tsx
    CheckoutNotice.tsx
    OrderTimeline.tsx
    AgentMessageList.tsx
    AgentChatDrawer.tsx
    OrderSummaryCard.tsx
    PageHeader.tsx
    Badge.tsx
    Button.tsx
```

### 10.1 AppShell

负责：

- 页面最大宽度
- 背景色
- 底部导航
- 内容区域滚动

### 10.2 AgentChatDrawer

以底部抽屉形式出现，不要做全屏大聊天。

功能：

- 显示角色名称和头像
- 显示历史消息
- 输入框
- 发送按钮
- loading 状态
- 关闭按钮

角色头像可以用 emoji 或圆形字母：

- 商家：店
- 骑手：骑
- 快递：快
- 顾问：顾
- 售后：后

### 10.3 OrderTimeline

显示订单状态时间线：

- 当前状态高亮
- 已完成状态打勾
- 未完成状态灰色

### 10.4 CheckoutNotice

下单确认页必须展示：

```text
这是一次模拟体验订单，不产生真实支付、真实发货或真实配送。
```

按钮文案：

```text
确认体验下单
```

不要写“假装下单”。

---

## 11. 关键交互细节

### 11.1 加入购物车

用户在商品详情页选择规格后，可以加入购物车。

如果没有选择规格，提示：

> 请先选择规格。

### 11.2 立即下单

立即下单时，如果未选择规格，自动选择默认规格或要求选择。  
建议要求用户选择，增强真实感。

### 11.3 订单创建

点击“确认体验下单”后：

- 生成 orderId
- 保存到 localStorage
- 清空对应购物车
- 跳转订单追踪页
- 初始化第一条系统消息

### 11.4 订单推进

进入订单页后自动推进。  
如果用户离开页面再回来，根据 localStorage 继续当前状态即可。  
不用做真实时间计算，MVP 用页面内定时器即可。

### 11.5 再来一单

订单完成后提供按钮：

- 再来一单
- 查看订单
- 回到首页

### 11.6 售后复盘

订单完成后出现“售后复盘”按钮。  
点击打开 AI 售后助手。  
AI 可以根据订单金额、商品类型、用户消息，回复消费复盘建议。

---

## 12. 示例文案

### 12.1 首页说明卡

```text
过瘾商城是一个模拟体验商城。你可以像正常购物一样浏览、咨询、下单和查看进度，但不会产生真实支付或配送。
```

### 12.2 商品页客服入口

```text
想问问再下单？
联系商家
```

### 12.3 下单确认提示

```text
下单前说明：
本订单仅用于模拟体验，不产生真实支付、真实发货或真实配送。
```

### 12.4 外卖订单消息

```text
商家：你的芋泥波波奶茶已开始制作，预计 6 分钟后完成。
骑手：我已取到餐，正在前往你的地址。
骑手：还有大约 500 米，预计 3 分钟后送达。
系统：订单已送达。
```

### 12.5 网购订单消息

```text
客服：订单已确认，商品正在备货。
快递员：包裹已出库，正在运输中。
快递员：包裹已到达配送站，预计今天送达。
系统：订单已签收。
```

### 12.6 办卡订单消息

```text
顾问：你的月卡申请已确认。
顾问：建议第一周先安排 2 次训练，不要把目标设得太满。
系统：会员卡已开通。
```

### 12.7 售后复盘消息

```text
售后助手：这次更像是一次奖励型消费。你已经完整体验了挑选和下单流程，可以先把它放到“明天再看”清单里。
```

---

## 13. 本地存储设计

使用 localStorage 保存：

```ts
type PersistedState = {
  cart: CartItem[];
  orders: Order[];
  settings: AIConfig;
};
```

Key 建议：

```ts
GUOYIN_CART
GUOYIN_ORDERS
GUOYIN_SETTINGS
```

### 13.1 清空数据

设置页提供：

```text
清空订单与购物车
```

点击后二次确认。

---

## 14. 边界与合规

### 14.1 必须做

- 首页明确说明是模拟体验商城。
- 下单确认页明确说明不真实交易。
- 设置页说明 AI 仅用于角色对话。
- 不使用真实品牌名。
- 不使用真实商家名。
- 不接真实支付。
- 不接真实地图。
- 不接真实配送。
- 不生成真实快递单号。
- 不承诺真实到达。
- 用户问真实性时必须明确说明边界。

### 14.2 不要做

不要出现这些体验：

- “你的虚拟奶茶正在虚拟制作”
- “AI 正在生成快乐”
- “假装骑手已经出发”
- “这是假的哦”
- “虚拟虚拟虚拟”

这类文案破坏沉浸感。

### 14.3 可以做

- 页面底部小字提示
- 下单确认页强提示
- 订单完成后轻量复盘
- 用户主动询问时解释清楚

---

## 15. 推荐开发步骤

### 阶段 1：搭建项目

任务：

- 创建 Vite React TypeScript 项目
- 配置路由
- 配置全局样式
- 搭建 AppShell 和 BottomNav
- 实现首页静态布局

验收：

- `npm run dev` 可运行
- 首页可访问
- 手机宽度布局正常

### 阶段 2：商品与店铺浏览

任务：

- 编写 mockData
- 实现频道页
- 实现店铺页
- 实现商品详情页
- 实现规格选择

验收：

- 能从首页进入频道
- 能进入店铺
- 能进入商品详情
- 商品信息来自固定数据

### 阶段 3：购物车与下单

任务：

- 实现购物车
- 实现加入购物车
- 实现下单确认页
- 实现订单创建
- 保存订单到 localStorage

验收：

- 能选规格加入购物车
- 能创建体验订单
- 下单确认页有明确边界说明

### 阶段 4：订单状态机

任务：

- 实现不同频道的订单状态流
- 实现订单追踪页
- 自动推进状态
- 追加系统消息和角色消息
- 实现订单完成页效果

验收：

- 外卖订单能从提交推进到送达
- 网购订单能从提交推进到签收
- 办卡订单能从申请推进到开通
- 状态时间线清楚

### 阶段 5：AI 角色对话

任务：

- 实现 AgentChatDrawer
- 实现 Mock AI Provider
- 商品页可联系商家/客服
- 订单页可联系骑手/快递/顾问
- 完成页可联系售后复盘

验收：

- 用户可以输入消息
- AI 能按角色回复
- 不同角色口吻不同
- 不出现全局 Chatbox

### 阶段 6：设置页与自定义 API

任务：

- 实现设置页
- 保存 AI 模式
- 支持填写 API Base URL / API Key / Model
- 实现 customProvider
- 接口失败 fallback mock

验收：

- 默认 mock 模式可用
- 不配置 API 也能完整体验
- 配置项保存在 localStorage
- 不内置真实 Key

### 阶段 7：打磨与提交

任务：

- 优化移动端视觉
- 优化文案
- 补充空状态
- 补充错误提示
- 执行 build
- 准备截图和演示说明

验收：

- `npm run build` 成功
- 主要流程无明显 bug
- 可录制 1 分钟演示

---

## 16. Definition of Done

项目完成时必须满足：

1. 首页不是聊天框，而是商城首页。
2. 用户可以浏览至少 4 个频道。
3. 至少有 8 个店铺。
4. 至少有 24 个商品。
5. 用户可以查看商品详情。
6. 用户可以选择规格。
7. 用户可以加入购物车。
8. 用户可以提交体验订单。
9. 下单确认页明确说明不产生真实交易。
10. 订单状态可以自动推进。
11. 外卖、网购、办卡、会员至少有不同状态文案。
12. 商品页可以联系 AI 客服。
13. 订单页可以联系 AI 骑手/快递员/顾问。
14. 订单完成后可以联系 AI 售后复盘。
15. AI 回复按角色区分，不是通用闲聊。
16. 页面流程内不反复出现“虚拟”字样。
17. 数据保存在 localStorage。
18. 设置页可以切换 AI 模式。
19. 不内置真实 API Key。
20. `npm run build` 成功。

---

## 17. 给 TRAE 的单次开发 Prompt

如果需要把任务一次性交给 TRAE，可以复制下面这段：

```text
请按照当前项目中的《过瘾商城 H5 开发文档》实现一个移动端 H5 Demo。

核心要求：
1. 产品是“可以认真逛的模拟商城”，不是 Chatbot。
2. 首页要像商城首页，不要做成大聊天框。
3. 用户可以浏览外卖、网购、办卡、会员四个频道。
4. 商品和店铺使用固定数据，不要让 AI 随机生成商品。
5. 用户可以进入店铺、查看商品详情、选规格、加入购物车、提交体验订单。
6. 首页和下单确认页需要明确提示：订单仅用于模拟体验，不产生真实支付、真实发货或真实配送。
7. 进入商品页、订单页、客服对话后要保持沉浸式，不要反复使用“虚拟”“假的”等词。
8. AI 只作为具体服务角色出现，包括商家客服、骑手、快递员、健身顾问、售后复盘助手。
9. 第一版 AI 使用 mock provider，后续预留 OpenAI-compatible 自定义 API 配置。
10. 实现订单状态机，订单状态自动推进，并根据外卖、网购、办卡、会员显示不同状态文案。
11. 使用 localStorage 保存购物车、订单和设置。
12. 保证 npm install、npm run dev、npm run build 可用。

请优先完成可运行闭环，再做视觉打磨。
```

---

## 18. 可选增强项

如果 MVP 完成后还有时间，可以加：

1. 心愿单：用户把商品加入“明天再看”。
2. 省钱统计：累计模拟订单金额。
3. 消费类型标签：奖励型、拥有型、自律型、无聊型。
4. 每日额度：每天 5 次 AI 对话额度。
5. 分享卡片：生成订单完成卡片。
6. PWA：支持添加到桌面。
7. 演示模式：一键自动跑完整流程。
8. 暗色模式。
9. 更真实的评价区。
10. 店铺搜索。

---

## 19. 演示脚本

比赛展示时可以按这个流程录制：

1. 打开首页，展示“过瘾商城”和频道入口。
2. 点击“外卖”。
3. 进入“云端奶茶铺”。
4. 点开“芋泥波波奶茶”。
5. 点击“联系商家”，问“七分糖会不会太甜？”
6. AI 商家客服回复。
7. 选择规格，加入购物车。
8. 进入下单确认页，展示边界提示。
9. 确认体验下单。
10. 进入订单追踪页，展示状态推进。
11. 点击“联系骑手”，骑手回复进度。
12. 订单完成。
13. 打开售后复盘，展示 AI 复盘建议。
14. 回到订单记录页，展示历史订单。

---

## 20. 最重要的产品判断

这个项目的胜负不在“AI 能不能说话”，而在“它是否真的像一个商城”。

因此开发时始终遵守：

- 商城是主体，AI 是服务角色。
- 浏览、挑选、下单、追踪是主流程。
- 商品固定，体验稳定。
- 首页说清边界，内部保持沉浸。
- 不做真实交易，不做真实配送。
- 不要把它做成聊天机器人。
