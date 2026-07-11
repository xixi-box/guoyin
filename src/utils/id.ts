// 生成短小的唯一 id。无需加密强度，仅用于本地演示数据。
export function makeId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}_${time}${random}`;
}

// 订单号生成，呈现为可读的时间戳序列。
export function makeOrderId(): string {
  const date = new Date();
  const stamp =
    `${date.getFullYear()}` +
    `${String(date.getMonth() + 1).padStart(2, '0')}` +
    `${String(date.getDate()).padStart(2, '0')}` +
    `${String(date.getHours()).padStart(2, '0')}` +
    `${String(date.getMinutes()).padStart(2, '0')}` +
    `${String(date.getSeconds()).padStart(2, '0')}`;
  const rand = Math.floor(Math.random() * 1000)
    .toString(36)
    .padStart(3, '0');
  return `GY${stamp}${rand}`.toUpperCase();
}
