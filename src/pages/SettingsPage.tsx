import { useState } from 'react';
import { Trash2, Info, Zap } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useSettings } from '../store/settingsStore';
import { useCart } from '../store/cartStore';
import { useOrders } from '../store/orderStore';
import { clearAllBusinessData } from '../services/storageService';
import { testCurrentConnection } from '../services/ai/AIProvider';
import type { AIMode } from '../types';

const MODE_OPTIONS: { mode: AIMode; title: string; desc: string }[] = [
  { mode: 'longcat', title: 'LongCat-2.0 默认模型', desc: '默认。预设 baseUrl 与模型名，填入 API Key 即可使用。失败时回退 Mock。' },
  { mode: 'custom', title: '自定义 OpenAI-compatible API', desc: '填写你自己的 Base URL / Model / API Key，失败时回退 Mock。' },
  { mode: 'mock', title: 'Mock 演示模式', desc: '本地模板回复，不联网，无需 API Key 即可完整体验。' },
];

type TestState =
  | { status: 'idle' }
  | { status: 'testing' }
  | { status: 'ok'; message: string }
  | { status: 'fail'; message: string };

export default function SettingsPage() {
  const { settings, setMode, setField } = useSettings();
  const { clear: clearCart } = useCart();
  const { clearOrders } = useOrders();
  const [confirmClear, setConfirmClear] = useState(false);
  const [test, setTest] = useState<TestState>({ status: 'idle' });

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    clearCart();
    clearOrders();
    clearAllBusinessData();
    setConfirmClear(false);
  }

  async function handleTest() {
    setTest({ status: 'testing' });
    try {
      const result = await testCurrentConnection(settings);
      if (result.ok) {
        setTest({ status: 'ok', message: result.message });
      } else {
        setTest({ status: 'fail', message: result.message });
      }
    } catch (err) {
      setTest({ status: 'fail', message: err instanceof Error ? err.message : '未知错误' });
    }
  }

  const showApiFields = settings.mode === 'longcat' || settings.mode === 'custom';

  return (
    <div>
      <PageHeader title="设置" showBack={false} />
      <div className="page">
        <h2 className="section-title">AI 模式</h2>
        <div className="mode-options">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              className={`mode-option${settings.mode === opt.mode ? ' mode-option--active' : ''}`}
              onClick={() => setMode(opt.mode)}
            >
              <span className="mode-option__radio" />
              <div>
                <p className="mode-option__title">{opt.title}</p>
                <p className="mode-option__desc">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {showApiFields && (
          <div className="card mt">
            <p className="tiny muted mb" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Info size={13} /> 配置仅保存在本地 localStorage，不会上传服务端。
            </p>
            {settings.mode === 'longcat' && (
              <p className="tiny muted mb">
                默认模型 <strong>LongCat-2.0</strong>，用于生成商家客服、骑手、快递员、售后和顾问回复。
              </p>
            )}
            <div className="field">
              <label className="field__label">API Base URL</label>
              <input
                className="field__input"
                placeholder="https://api.longcat.chat/openai/v1"
                value={settings.baseUrl}
                onChange={(e) => setField('baseUrl', e.target.value)}
              />
              <p className="field__hint">兼容 OpenAI Chat Completions 风格接口</p>
            </div>
            <div className="field">
              <label className="field__label">Model</label>
              <input
                className="field__input"
                placeholder="LongCat-2.0"
                value={settings.model}
                onChange={(e) => setField('model', e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field__label">API Key</label>
              <input
                className="field__input"
                type="password"
                placeholder="sk-..."
                value={settings.apiKey ?? ''}
                onChange={(e) => setField('apiKey', e.target.value)}
              />
              <p className="field__hint">仅用于本地请求，不会内置或上传</p>
            </div>
            <div className="field">
              <label className="field__label">Temperature ({settings.temperature.toFixed(2)})</label>
              <input
                className="field__input"
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setField('temperature', Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label className="field__label">Max Tokens</label>
              <input
                className="field__input"
                type="number"
                min="100"
                max="4000"
                value={settings.maxTokens}
                onChange={(e) => setField('maxTokens', Number(e.target.value))}
              />
            </div>

            <Button variant="secondary" size="block" className="settings-test-btn" onClick={handleTest}>
              <Zap size={14} /> 测试连接
            </Button>
            {test.status !== 'idle' && (
              <p
                className={`settings-test-result tiny mt-sm${
                  test.status === 'ok'
                    ? ' settings-test-result--ok'
                    : test.status === 'fail'
                      ? ' settings-test-result--fail'
                      : ''
                }`}
              >
                {test.status === 'testing'
                  ? '正在测试…'
                  : test.status === 'ok'
                    ? `连接成功：${test.message}`
                    : `连接失败：${test.message}`}
              </p>
            )}
          </div>
        )}

        <h2 className="section-title">数据管理</h2>
        <div className="settings-section">
          <div className="settings-row">
            <div>
              <p className="settings-row__label">清空订单与购物车</p>
              <p className="settings-row__desc">删除本地保存的购物车与订单记录</p>
            </div>
            <Button variant={confirmClear ? 'danger' : 'ghost'} size="sm" onClick={handleClear}>
              <Trash2 size={14} /> {confirmClear ? '再次确认清空' : '清空'}
            </Button>
          </div>
        </div>

        <h2 className="section-title">产品说明</h2>
        <div className="settings-section">
          <div className="settings-row">
            <div>
              <p className="settings-row__label">过瘾商城</p>
              <p className="settings-row__desc">
                一个可以认真逛、认真选、认真下单的 AI 沉浸式模拟消费商城。
              </p>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <p className="settings-row__label">关于 AI 角色</p>
              <p className="settings-row__desc">
                AI 仅作为商城流程中的服务角色出现，包括商家客服、骑手、快递员、健身顾问与售后复盘助手，不是通用聊天机器人。
              </p>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <p className="settings-row__label">体验边界</p>
              <p className="settings-row__desc">
                所有订单均为模拟体验订单，不产生真实支付、真实发货或真实配送。
              </p>
            </div>
          </div>
        </div>

        <p className="disclaimer">当前为模拟体验商城，不产生真实交易。</p>
      </div>
    </div>
  );
}
