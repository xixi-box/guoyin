import { useEffect, useRef, useState } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import type { AgentMessage, Order, Product, RoleType, Store } from '../types';
import { getAIProvider } from '../services/ai/AIProvider';
import { makeId } from '../utils/id';
import { relativeTime } from '../utils/time';
import { roleAvatar } from './AgentMessageList';
import { useSettings } from '../store/settingsStore';

interface ChatTurn {
  id: string;
  side: 'agent' | 'user';
  content: string;
  roleType?: RoleType;
  roleName?: string;
  createdAt: string;
}

interface AgentChatDrawerProps {
  roleType: RoleType;
  roleName: string;
  store?: Store;
  product?: Product;
  order?: Order;
  seedMessages?: AgentMessage[];
  open: boolean;
  onClose: () => void;
}

const GREETINGS: Record<RoleType, string> = {
  merchant: '你好，关于这款商品有什么想了解的？口味、规格都可以问我。',
  rider: '你好，关于配送有什么可以帮你的？',
  courier: '你好，关于包裹有什么想问的？',
  customer_service: '你好，我是客服，有什么可以帮你？',
  fitness_consultant: '你好，关于办卡或训练计划都可以问我。',
  after_sales: '订单已完成。我们可以一起简单复盘一下这次消费，你想聊点什么？',
  system: '你好。',
};

export function AgentChatDrawer({
  roleType,
  roleName,
  store,
  product,
  order,
  seedMessages = [],
  open,
  onClose,
}: AgentChatDrawerProps) {
  const { settings } = useSettings();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 打开时初始化：种子消息 + 角色问候。只在 open 从 false 变为 true 时执行一次，
  // 避免 seedMessages 更新（如订单消息追加）导致 input 被频繁清空。
  useEffect(() => {
    if (!open) return;
    const now = new Date().toISOString();
    const seeded: ChatTurn[] = seedMessages.map((m) => ({
      id: m.id,
      side: 'agent',
      content: m.content,
      roleType: m.roleType,
      roleName: m.roleName,
      createdAt: m.createdAt,
    }));
    const greeting: ChatTurn = {
      id: makeId('turn'),
      side: 'agent',
      content: GREETINGS[roleType],
      roleType,
      roleName,
      createdAt: now,
    };
    setTurns([...seeded, greeting]);
    setInput('');
    setLoading(false);
  }, [open, roleType, roleName]);

  // 自动滚动到底部。
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;
    const now = new Date().toISOString();
    const userTurn: ChatTurn = { id: makeId('turn'), side: 'user', content: text, createdAt: now };
    setTurns((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    const provider = getAIProvider(settings);
    const history: AgentMessage[] = turns
      .filter((t) => t.side === 'agent' && t.roleType)
      .map((t) => ({
        id: t.id,
        roleType: t.roleType as RoleType,
        roleName: t.roleName ?? roleName,
        content: t.content,
        createdAt: t.createdAt,
      }));

    try {
      const reply = await provider.generateAgentReply({
        roleType,
        store,
        product,
        order,
        userMessage: text,
        conversationHistory: history,
      });
      const replyTurn: ChatTurn = {
        id: makeId('turn'),
        side: 'agent',
        content: reply,
        roleType,
        roleName,
        createdAt: new Date().toISOString(),
      };
      setTurns((prev) => [...prev, replyTurn]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <header className="drawer__header">
          <div className="drawer__title">
            <span className="drawer__avatar" aria-hidden>{roleAvatar(roleType)}</span>
            <div>
              <p className="drawer__role">{roleName}</p>
              <p className="drawer__sub tiny muted">AI 服务角色 · 模拟体验</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </header>

        <div className="drawer__body" ref={scrollRef}>
          {turns.map((turn) =>
            turn.side === 'agent' ? (
              <div key={turn.id} className="chat-bubble chat-bubble--agent">
                <span className="chat-bubble__avatar" aria-hidden>{roleAvatar(turn.roleType ?? roleType)}</span>
                <div>
                  <div className="chat-bubble__head tiny muted">
                    {turn.roleName ?? roleName} · {relativeTime(turn.createdAt)}
                  </div>
                  <p className="chat-bubble__text">{turn.content}</p>
                </div>
              </div>
            ) : (
              <div key={turn.id} className="chat-bubble chat-bubble--user">
                <p className="chat-bubble__text">{turn.content}</p>
              </div>
            ),
          )}
          {loading && (
            <div className="chat-bubble chat-bubble--agent">
              <span className="chat-bubble__avatar" aria-hidden>{roleAvatar(roleType)}</span>
              <p className="chat-bubble__text chat-bubble__text--loading">
                <Loader2 size={14} className="spin" /> 正在输入…
              </p>
            </div>
          )}
        </div>

        <footer className="drawer__footer">
          <input
            className="drawer__input"
            placeholder={`对 ${roleName} 说点什么…`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            disabled={loading}
          />
          <button className="drawer__send" onClick={handleSend} disabled={loading || !input.trim()} aria-label="发送">
            <Send size={18} color="#fff" />
          </button>
        </footer>
      </div>
    </div>
  );
}
