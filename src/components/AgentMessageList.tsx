import type { AgentMessage } from '../types';
import { relativeTime } from '../utils/time';

// 开发文档第 10.2 节角色头像。
const ROLE_AVATAR: Record<string, string> = {
  merchant: '店',
  rider: '骑',
  courier: '快',
  customer_service: '客',
  fitness_consultant: '顾',
  after_sales: '后',
  system: '系',
};

export function roleAvatar(roleType: string): string {
  return ROLE_AVATAR[roleType] ?? '商';
}

export function AgentMessageList({ messages }: { messages: AgentMessage[] }) {
  return (
    <div className="agent-messages">
      {messages.map((m) => (
        <div key={m.id} className={`agent-msg${m.roleType === 'system' ? ' agent-msg--system' : ''}`}>
          {m.roleType !== 'system' && (
            <span className="agent-msg__avatar" aria-hidden>
              {roleAvatar(m.roleType)}
            </span>
          )}
          <div className="agent-msg__bubble">
            <div className="agent-msg__head">
              <span className="agent-msg__role">{m.roleName}</span>
              <span className="agent-msg__time tiny muted">{relativeTime(m.createdAt)}</span>
            </div>
            <p className="agent-msg__text">{m.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
