import { useEffect, useRef, useState } from 'react';

// 通用倒计时 hook：从给定秒数开始每秒递减，到 0 停止。
// 用于订单页 ETA 倒数（分:秒）和首页闪购倒计时。
// unmount 时自动清理 interval，避免泄漏。
//
// 用法：const { secondsLeft } = useCountdown(180); // 3 分钟
export function useCountdown(initialSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(() => Math.max(0, Math.floor(initialSeconds)));
  const timerRef = useRef<number | null>(null);

  // 当传入的初始秒数变化时重置（如订单状态推进后 ETA 变化）。
  useEffect(() => {
    setSecondsLeft(Math.max(0, Math.floor(initialSeconds)));
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [secondsLeft > 0]); // 仅在运行/停止切换时重建 interval

  return { secondsLeft, isDone: secondsLeft <= 0 };
}

// 把秒数格式化为「X 分 Y 秒」或「Y 秒」文案。
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return '已送达';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m <= 0) return `${s} 秒`;
  return `${m} 分 ${s.toString().padStart(2, '0')} 秒`;
}

// 把秒数格式化为限时秒杀用的两位块「HH:MM:SS」或「MM:SS」。
export function formatFlashSale(seconds: number): { h: string; m: string; s: string } {
  const safe = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    h: h.toString().padStart(2, '0'),
    m: m.toString().padStart(2, '0'),
    s: s.toString().padStart(2, '0'),
  };
}
