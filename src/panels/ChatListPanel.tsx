import React, { useEffect } from 'react';
import { useAppStore } from '../store/store';
import { useChat } from '../hooks/useChat';
import { format } from 'date-fns';

export function ChatListPanel() {
  const { chats, setActivePanel, setSelectedMom, moms } = useAppStore();
  const { loadChats, openChat } = useChat();

  useEffect(() => {
    loadChats();
  }, []);

  const handleOpenChat = async (chat: any) => {
    // For simplicity, find partner from participants
    const myId = useAppStore.getState().myProfile?.id;
    const partnerId = chat.participants.find((p: string) => p !== myId);
    if (partnerId) {
      await openChat(partnerId);
      setActivePanel('chat');
    }
  };

  return (
    <div className="scroll-content">
      <div className="gradient-header">
        <h1>💬 Чаты</h1>
        <p>Ваши разговоры с мамами</p>
      </div>

      {chats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__emoji">💬</div>
          <div className="empty-state__text">Пока нет чатов</div>
          <div className="empty-state__subtext">
            Найдите маму и начните общение!
          </div>
          <button
            className="btn-primary"
            style={{ marginTop: 16, width: 'auto', padding: '12px 32px' }}
            onClick={() => setActivePanel('search')}
          >
            Найти мам 🔍
          </button>
        </div>
      ) : (
        chats.map((chat) => (
          <div
            key={chat.id}
            className="chat-list-item"
            onClick={() => handleOpenChat(chat)}
          >
            <img
              src="https://vk.com/images/camera_200.png"
              alt=""
              className="chat-list-item__avatar"
            />
            <div className="chat-list-item__info">
              <div className="chat-list-item__top">
                <span className="chat-list-item__name">
                  Чат
                </span>
                <span className="chat-list-item__time">
                  {chat.lastMessage
                    ? format(new Date(chat.lastMessage.timestamp), 'HH:mm')
                    : ''}
                </span>
              </div>
              <div className="chat-list-item__last-msg">
                {chat.lastMessage?.text || 'Нет сообщений'}
              </div>
            </div>
            {chat.unreadCount > 0 && (
              <div
                style={{
                  background: 'var(--mom-pink)',
                  color: 'white',
                  borderRadius: '50%',
                  width: 22,
                  height: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  alignSelf: 'center',
                }}
              >
                {chat.unreadCount}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}