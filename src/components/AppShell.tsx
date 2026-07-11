import { BottomNav } from './BottomNav';

// 开发文档第 10.1 节：AppShell 负责最大宽度、背景、底部导航、内容滚动。
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <main className="app-content">{children}</main>
      <BottomNav />
    </div>
  );
}
