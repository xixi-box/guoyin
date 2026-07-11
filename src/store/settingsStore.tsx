import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AIConfig, AIMode } from '../types';
import { STORAGE_KEYS, loadJSON, saveJSON } from '../services/storageService';

// V2 默认使用 LongCat-2.0（开发文档 8.2/8.5）。
// apiKey 留空，用户在设置页填写后存 localStorage，不进代码仓库。
const DEFAULT_SETTINGS: AIConfig = {
  mode: 'longcat',
  baseUrl: 'https://api.longcat.chat/openai/v1',
  model: 'LongCat-2.0',
  apiKey: '',
  maxTokens: 1000,
  temperature: 0.7,
};

interface SettingsContextValue {
  settings: AIConfig;
  setMode: (mode: AIMode) => void;
  setField: <K extends keyof AIConfig>(key: K, value: AIConfig[K]) => void;
  update: (patch: Partial<AIConfig>) => void;
  reset: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AIConfig>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJSON<Partial<AIConfig>>(STORAGE_KEYS.settings, {}),
  }));

  useEffect(() => {
    saveJSON(STORAGE_KEYS.settings, settings);
  }, [settings]);

  const setMode = useCallback((mode: AIMode) => {
    setSettings((prev) => ({ ...prev, mode }));
  }, []);

  const setField = useCallback(<K extends keyof AIConfig>(key: K, value: AIConfig[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const update = useCallback((patch: Partial<AIConfig>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, setMode, setField, update, reset }),
    [settings, setMode, setField, update, reset],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings 必须在 SettingsProvider 内使用');
  return ctx;
}
