// 模拟物流相关数据（文档 13.1）。

export interface SimulatedAddress {
  name: string;
  phone: string;
  address: string;
  tag?: string; // 家 / 公司 / 学校
}

export const SIMULATED_ADDRESSES: SimulatedAddress[] = [
  { name: '体验用户', phone: '138****0000', address: '上海市 浦东新区 模拟体验区 88 号', tag: '家' },
  { name: '体验用户', phone: '138****0000', address: '上海市 杨浦区 学习生活区 12 号', tag: '公司' },
  { name: '体验用户', phone: '138****0000', address: '上海市 闵行区 晚风街 66 号', tag: '学校' },
];

export const DEFAULT_ADDRESS = SIMULATED_ADDRESSES[0].address;

// 外卖骑手名池。
export const RIDER_NAMES: string[] = [
  '小李', '小张', '小王', '小陈', '小刘', '小赵', '小孙', '小周',
  '阿强', '阿明', '阿杰', '阿伟',
];

// 快递节点名池（用于 express 流的物流轨迹）。
export const EXPRESS_NODES: { key: string; label: string; description: string }[] = [
  { key: 'warehouse', label: '华东发货仓', description: '商品已打包，等待出库' },
  { key: 'linehaul', label: '华东干线运输', description: '运输中，预计 12 小时到达中转' },
  { key: 'transfer', label: '华东中转中心', description: '已到达中转，正在分拣' },
  { key: 'local_station', label: '上海本地配送站', description: '已到达本地配送站' },
  { key: 'out_for_delivery', label: '快递员派送中', description: '派送前会电话联系' },
];

// 城市定位（首页顶部显示）。
export const CITY_LABEL = '上海 · 模拟体验区';

// 评价模板池（文档 13.3）。
export const REVIEW_TEMPLATES: string[] = [
  '包装挺好，和页面描述一致。',
  '客服回复比较快，规格解释清楚。',
  '送达时间在预期内，整体体验不错。',
  '价格比平时低一点，领券后更合适。',
  '外观挺喜欢，先加入收藏了。',
  '物流比想象中快，包装也结实。',
  '使用一周后追评：稳定没有问题。',
  '第二次购买了，品质稳定。',
  '细节做工可以，没有瑕疵。',
  '推荐给朋友了，性价比合适。',
  '规格选择丰富，找到合适的。',
  '售后响应及时，问题已解决。',
];

export const REVIEW_USER_NAMES: string[] = [
  '匿名用户', 'a***8', '用户 8821', '小喵', '路人甲', '夜行人',
  '囤货党', '颜控一枚', '老客户了', '新人体验', '夕月', '夏日',
];
