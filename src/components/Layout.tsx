import React from 'react';
import { useAppStore } from '../store/store';
import { tapticNotification } from '../vkBridge';

const tabs = [
  { id: 'home', icon: '🏠', label: 'Главная' },
  { id: 'search', icon: '🔍', label: 'Поиск' },
  { id: 'chats', icon: '💬', label: 'Чаты' },
  { id: 'profile', icon: '👤', label: 'Профиль' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { activePanel, setActivePanel, chats, myProfile } = useAppStore();

  const totalUnread = chats.reduce((sum, c) => sum + c.unreadCount, 0);

  const handleTabClick = (id: string) => {
    setActivePanel(id);
    tapticNotification('success');
  };

  return (
    <div className="app-container">
      {children}

      <nav className="bottom-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`bottom-tab ${activePanel === tab.id ? 'bottom-tab--active' : ''}`}
            onClick={() => handleTabClick(tab.id)}
            style={{ position: 'relative' }}
          >
            <span className="bottom-tab__icon">{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.id === 'chats' && totalUnread > 0 && (
              <span className="bottom-tab__badge">{totalUnread}</span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}