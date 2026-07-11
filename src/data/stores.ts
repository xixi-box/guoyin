import type { CategoryId, Store } from '../types';

// 每个品类 3-5 家店铺，虚构但真实感强（文档 13.2）。
// 店铺 id 与品类前缀保持一致，方便生成器引用。

function makeStore(
  id: string,
  categoryId: CategoryId,
  name: string,
  rating: number,
  monthlySales: number,
  followers: number,
  deliveryTime: string,
  deliveryFee: number,
  minOrder: number,
  announcement: string,
  tags: string[],
  coupons: Store['coupons'],
  shipFrom?: string,
): Store {
  return {
    id,
    categoryId,
    name,
    cover: `store-${id}`,
    rating,
    monthlySales,
    followers,
    deliveryTime,
    deliveryFee,
    minOrder,
    announcement,
    tags,
    coupons,
    shipFrom,
  };
}

export const stores: Store[] = [
  // 外卖餐饮（5 家）
  makeStore('cloud-milk-tea', 'takeout', '青柚奶茶铺', 4.8, 5233, 1820, '30 分钟', 3, 15, '今日推荐：芋泥波波奶茶第二杯半价。', ['奶茶', '果汁', '甜品'], [
    { id: 'cmt-1', text: '满 25 减 5', description: '全场可用', threshold: 25, discount: 5, scope: '外卖' },
    { id: 'cmt-2', text: '第二杯半价', description: '指定奶茶', threshold: 0, discount: 0, scope: '外卖' },
  ]),
  makeStore('deer-light-meal', 'takeout', '鹿鸣轻食厨房', 4.7, 3120, 980, '35 分钟', 5, 20, '低卡轻食，每日现做。', ['轻食', '沙拉', '低卡'], [
    { id: 'dlm-1', text: '满 30 减 8', description: '工作日午餐', threshold: 30, discount: 8, scope: '外卖' },
  ]),
  makeStore('twilight-bar', 'takeout', '暮光小酒馆', 4.6, 1450, 620, '40 分钟', 6, 30, '深夜食堂，22 点后不打烊。', ['夜宵', '小酒', '简餐'], [
    { id: 'tb-1', text: '满 50 减 12', description: '夜宵专场', threshold: 50, discount: 12, scope: '外卖' },
  ]),
  makeStore('gu-yu-noodles', 'takeout', '谷雨面馆', 4.5, 4380, 1320, '28 分钟', 2, 12, '现做汤面，浇头现炒。', ['面食', '快餐'], [
    { id: 'gyn-1', text: '满 20 减 4', description: '午餐时段', threshold: 20, discount: 4, scope: '外卖' },
  ]),
  makeStore('zhi-xia-coffee', 'takeout', '知夏咖啡', 4.9, 2210, 1540, '25 分钟', 4, 18, '精品豆，手冲每日限定。', ['咖啡', '饮品'], [
    { id: 'zxc-1', text: '满 30 减 6', description: '咖啡专区', threshold: 30, discount: 6, scope: '外卖' },
  ]),

  // 手机数码（4 家）
  makeStore('sky-digital', 'phone-digital', '北岸数码旗舰店', 4.9, 18342, 32100, '次日达', 0, 0, '官方授权，正品保障，七天无理由。', ['手机', '平板', '配件'], [
    { id: 'sd-1', text: '领券立减 300', description: '满 3000 可用', threshold: 3000, discount: 300, scope: '数码' },
    { id: 'sd-2', text: '12 期免息', description: '指定机型', threshold: 0, discount: 0, scope: '数码' },
  ], '广东深圳'),
  makeStore('silver-stone-phone', 'phone-digital', '银石手机专营', 4.7, 9210, 14200, '次日达', 0, 0, '以旧换新，专业验机。', ['手机', '以旧换新'], [
    { id: 'ss-1', text: '以旧换新补贴', description: '换新机型', threshold: 0, discount: 0, scope: '数码' },
  ], '广东东莞'),
  makeStore('luo-chuan-audio', 'phone-digital', '洛川音频馆', 4.8, 6420, 9800, '次日达', 0, 0, '耳机、音箱、麦克风专业店。', ['耳机', '音箱'], [
    { id: 'lc-1', text: '满 500 减 30', description: '耳机专区', threshold: 500, discount: 30, scope: '数码' },
  ], '江苏苏州'),
  makeStore('warm-island-watch', 'phone-digital', '暖岛智能穿戴', 4.6, 3210, 5400, '次日达', 0, 0, '智能手表、手环、健康监测。', ['手表', '手环'], [], '浙江杭州'),

  // 电脑办公（3 家）
  makeStore('star-river-computer', 'computer-office', '星河电脑办公', 4.8, 8210, 13400, '次日达', 0, 0, '笔记本、显示器、外设一站式。', ['笔记本', '显示器', '键鼠'], [
    { id: 'sr-1', text: '满 2000 减 100', description: '电脑专区', threshold: 2000, discount: 100, scope: '数码' },
  ], '江苏南京'),
  makeStore('bai-ta-peripheral', 'computer-office', '白塔外设工坊', 4.7, 5120, 8200, '次日达', 0, 0, '机械键盘、电竞鼠标专业店。', ['键盘', '鼠标'], [
    { id: 'bt-1', text: '满 300 减 20', description: '外设专区', threshold: 300, discount: 20, scope: '数码' },
  ], '广东深圳'),
  makeStore('lin-feng-printer', 'computer-office', '临风打印耗材', 4.5, 1820, 2400, '次日达', 0, 0, '打印机、墨盒、纸张耗材。', ['打印机', '耗材'], [], '广东广州'),

  // 家电家居（3 家）
  makeStore('cloud-whale-home', 'home-appliance', '云鲸家居馆', 4.7, 4310, 7200, '2 日达', 0, 0, '小家电、收纳、灯具。', ['小家电', '收纳'], [
    { id: 'cwh-1', text: '满 500 减 40', description: '家居专区', threshold: 500, discount: 40, scope: '全场' },
  ], '浙江宁波'),
  makeStore('sen-yu-furniture', 'home-appliance', '森屿家居馆', 4.6, 2810, 4500, '3 日达', 0, 0, '家具、布艺、装饰。', ['家具', '布艺'], [], '江苏苏州'),
  makeStore('mu-ye-kitchen', 'home-appliance', '沐野厨房好物', 4.8, 3210, 5100, '次日达', 0, 0, '厨具、餐具、烘焙工具。', ['厨具', '餐具'], [
    { id: 'my-1', text: '满 200 减 15', description: '厨具专区', threshold: 200, discount: 15, scope: '全场' },
  ], '广东佛山'),

  // 服饰鞋包（4 家）
  makeStore('lin-feng-fashion', 'fashion', '临风服饰', 4.6, 6210, 9800, '次日达', 0, 0, '通勤简约风，男女同款。', ['男装', '女装'], [
    { id: 'lf-1', text: '满 300 减 30', description: '服饰专区', threshold: 300, discount: 30, scope: '全场' },
  ], '浙江杭州'),
  makeStore('bai-ta-shoes', 'fashion', '白塔鞋靴', 4.5, 4120, 6800, '次日达', 0, 0, '运动鞋、皮鞋、帆布鞋。', ['鞋靴'], [], '福建泉州'),
  makeStore('lan-ting-bag', 'fashion', '澜庭箱包', 4.7, 2810, 4200, '次日达', 0, 0, '通勤包、双肩包、旅行箱。', ['箱包'], [
    { id: 'lt-1', text: '满 500 减 50', description: '箱包专区', threshold: 500, discount: 50, scope: '全场' },
  ], '广东广州'),
  makeStore('zhi-xia-accessory', 'fashion', '知夏配饰', 4.4, 1820, 3100, '次日达', 0, 0, '帽子、围巾、饰品。', ['配饰'], [], '浙江义乌'),

  // 美妆个护（3 家）
  makeStore('bai-ta-beauty', 'beauty-care', '白塔美妆个护', 4.8, 9210, 18200, '次日达', 0, 0, '护肤、彩妆、香氛正品保障。', ['护肤', '彩妆'], [
    { id: 'btb-1', text: '满 300 减 30', description: '美妆专区', threshold: 300, discount: 30, scope: '全场' },
    { id: 'btb-2', text: '会员 88 折', description: '会员专享', threshold: 0, discount: 0, scope: '会员' },
  ], '上海'),
  makeStore('nuan-dao-skincare', 'beauty-care', '暖岛护肤', 4.6, 5210, 9400, '次日达', 0, 0, '敏感肌专研、温和护肤。', ['护肤'], [], '广东广州'),
  makeStore('gu-yu-personal', 'beauty-care', '谷雨个护清洁', 4.5, 3120, 5400, '次日达', 0, 0, '洗发、沐浴、口腔护理。', ['个护'], [], '江苏苏州'),

  // 食品饮料（3 家）
  makeStore('cloud-edge-super', 'food-drink', '云边生活超市', 4.7, 8210, 13200, '次日达', 0, 0, '零食饮料、粮油调味，整箱更优惠。', ['零食', '饮料', '粮油'], [
    { id: 'ces-1', text: '满 99 减 15', description: '食品专区', threshold: 99, discount: 15, scope: '全场' },
  ], '上海'),
  makeStore('song-guo-snack', 'food-drink', '松果零食铺', 4.6, 4310, 7200, '次日达', 0, 0, '坚果、果干、膨化。', ['零食'], [], '福建厦门'),
  makeStore('lan-ting-drink', 'food-drink', '澜庭饮品站', 4.5, 2120, 3800, '次日达', 0, 0, '气泡水、咖啡液、茶饮。', ['饮料'], [], '广东深圳'),

  // 运动户外（3 家）
  makeStore('lan-ting-fitness-store', 'sports-outdoor', '澜庭运动装备', 4.7, 3210, 5800, '次日达', 0, 0, '跑步、瑜伽、健身装备。', ['健身', '瑜伽'], [
    { id: 'ltf-1', text: '满 300 减 30', description: '运动专区', threshold: 300, discount: 30, scope: '全场' },
  ], '浙江杭州'),
  makeStore('mu-ye-outdoor', 'sports-outdoor', '沐野户外', 4.6, 2120, 4100, '次日达', 0, 0, '露营、徒步、骑行。', ['露营', '徒步'], [], '江苏南京'),
  makeStore('silver-stone-ball', 'sports-outdoor', '银石球类专营', 4.4, 1820, 3200, '次日达', 0, 0, '篮球、足球、羽毛球。', ['球类'], [], '福建泉州'),

  // 图书文具（3 家）
  makeStore('zhi-xia-book', 'books-stationery', '知夏书局', 4.8, 4210, 8200, '次日达', 0, 0, '新书、畅销、童书。', ['图书'], [
    { id: 'zxb-1', text: '满 100 减 10', description: '图书专区', threshold: 100, discount: 10, scope: '全场' },
  ], '北京'),
  makeStore('mu-guang-stationery', 'books-stationery', '暮光文具', 4.6, 2810, 4500, '次日达', 0, 0, '笔、本、办公纸品。', ['文具'], [], '浙江宁波'),
  makeStore('star-river-edu', 'books-stationery', '星河教育图书', 4.7, 1820, 3200, '次日达', 0, 0, '教辅、考试、专业书。', ['教辅'], [], '北京'),

  // 宠物生活（2 家）
  makeStore('song-guo-pet', 'pet-life', '松果宠物生活', 4.8, 5210, 9800, '次日达', 0, 0, '主粮、零食、用品齐全。', ['宠物'], [
    { id: 'sgp-1', text: '满 200 减 20', description: '宠物专区', threshold: 200, discount: 20, scope: '全场' },
  ], '上海'),
  makeStore('warm-island-pet', 'pet-life', '暖岛宠物', 4.6, 2120, 4100, '次日达', 0, 0, '猫狗用品、玩具。', ['宠物'], [], '江苏苏州'),

  // 母婴玩具（2 家）
  makeStore('nuan-dao-mom', 'mom-baby-toy', '暖岛母婴', 4.8, 6210, 11200, '次日达', 0, 0, '纸尿裤、奶粉、洗护。', ['母婴'], [
    { id: 'ndm-1', text: '满 300 减 30', description: '母婴专区', threshold: 300, discount: 30, scope: '全场' },
  ], '广东广州'),
  makeStore('mu-guang-toy', 'mom-baby-toy', '暮光玩具', 4.5, 2120, 3800, '次日达', 0, 0, '积木、毛绒、桌游。', ['玩具'], [], '广东汕头'),

  // 本地生活（3 家）
  makeStore('lan-ting-fitness-center', 'local-service', '澜庭健身中心', 4.7, 1820, 3200, '即时生效', 0, 0, '体验卡、月卡、私教课。', ['健身', '体验'], [
    { id: 'ltfc-1', text: '新客立减 50', description: '首次到店', threshold: 0, discount: 50, scope: '本地生活' },
  ]),
  makeStore('cloud-whale-spa', 'local-service', '云鲸SPA馆', 4.6, 920, 1800, '即时生效', 0, 0, '肩颈、按摩、放松套餐。', ['按摩', 'SPA'], [
    { id: 'cws-1', text: '满 200 减 30', description: '本地生活', threshold: 200, discount: 30, scope: '本地生活' },
  ]),
  makeStore('star-river-course', 'local-service', '星河课程中心', 4.8, 1320, 2400, '即时生效', 0, 0, '在线课程、训练营、考证辅导。', ['课程'], []),

  // 会员订阅（3 家）
  makeStore('shi-guang-member', 'membership', '拾光会员中心', 4.8, 8210, 18200, '即时生效', 0, 0, '视频、音乐、云盘会员一站开。', ['会员'], [
    { id: 'sgm-1', text: '会员 88 折', description: '续费专享', threshold: 0, discount: 0, scope: '会员' },
  ]),
  makeStore('cloud-edge-vip', 'membership', '云边权益站', 4.6, 4210, 8200, '即时生效', 0, 0, '联合会员、年卡、季卡。', ['会员'], []),
  makeStore('bai-ta-subscription', 'membership', '白塔订阅服务', 4.5, 2120, 3800, '即时生效', 0, 0, '杂志、报纸、知识付费。', ['订阅'], []),

  // 旅行娱乐（2 家）
  makeStore('lin-feng-travel', 'travel-entertainment', '临风旅行', 4.7, 2810, 5400, '即时生效', 0, 0, '景点门票、酒店套餐。', ['旅行'], [
    { id: 'lft-1', text: '满 500 减 50', description: '旅行专区', threshold: 500, discount: 50, scope: '本地生活' },
  ]),
  makeStore('mu-ye-ticket', 'travel-entertainment', '沐野票务', 4.6, 1820, 3200, '即时生效', 0, 0, '演出、电影、展览票。', ['票务'], []),

  // 桌搭潮玩（2 家）
  makeStore('mu-guang-desk', 'desk-toy', '暮光桌搭', 4.7, 3210, 6800, '次日达', 0, 0, '桌搭、键帽、装饰。', ['桌搭'], [
    { id: 'mgd-1', text: '满 200 减 15', description: '桌搭专区', threshold: 200, discount: 15, scope: '全场' },
  ], '广东深圳'),
  makeStore('silver-stone-toy', 'desk-toy', '银石潮玩', 4.6, 2120, 4500, '次日达', 0, 0, '手办、盲盒、潮玩。', ['潮玩'], [], '广东东莞'),
];

export function getStore(storeId: string): Store | undefined {
  return stores.find((s) => s.id === storeId);
}

export function getStoresByCategory(categoryId: CategoryId): Store[] {
  return stores.filter((s) => s.categoryId === categoryId);
}
