// V2 LongCat-2.0 默认 AI Provider（文档 8.2/8.3）。
// 薄包装 customProvider，预设 baseUrl=https://api.longcat.chat/openai/v1、model=LongCat-2.0。
// apiKey 从 settings 读取（用户在设置页填，存 localStorage，不进代码仓库）。
// 失败时 fallback mock（与 customProvider 一致）。

import type { AIConfig } from '../../types';
import { createCustomProvider, type CustomProvider } from './customProvider';

export const LONGCAT_DEFAULT_BASE_URL = 'https://api.longcat.chat/openai/v1';
export const LONGCAT_DEFAULT_MODEL = 'LongCat-2.0';

export interface LongCatProvider extends CustomProvider {}

export function createLongCatProvider(config: AIConfig): LongCatProvider {
  // 合并 LongCat 默认配置与用户自定义（用户可在设置页覆盖 baseUrl/model/apiKey）
  const merged: AIConfig = {
    ...config,
    mode: 'longcat',
    baseUrl: config.baseUrl?.trim() || LONGCAT_DEFAULT_BASE_URL,
    model: config.model?.trim() || LONGCAT_DEFAULT_MODEL,
  };
  return createCustomProvider(merged);
}
