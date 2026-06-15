import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { format } from 'date-fns';

interface Props {
  messages: ChatMessage[];
  myProfileId: string;
  onSend: (text: string) => void;
  onBack: () => void;
  partnerName: string;
  partnerAvatar: string;
  onVideoCall?: () => void;
}

export function TextChat({
  messages,
  myProfileId,
  onSend,
  onBack,
  partnerName,
  partnerAvatar,
  onVideoCall,
}: Props) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 16px',
          background: 'white',
          borderBottom: '1px solid #F0F0F0',
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            padding: 4,
          }}
        >
          ←
        </button>
        <img
          src={partnerAvatar}
          alt=""
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            objectFit: 'cover',
          }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{partnerName}</div>
        </div>
        {onVideoCall && (
          <button
            onClick={onVideoCall}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 22,
              cursor: 'pointer',
            }}
          >
            📹
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <div className="empty-state__emoji">👋</div>
            <div className="empty-state__text">Начните общение!</div>
            <div className="empty-state__subtext">
              Напишите первое сообщение
            </div>
          </div>
        )}
        {messages.map((msg) => {
          const isMine = msg.senderId === myProfileId;
          return (
            <div
              key={msg.id}
              className={`chat-bubble ${
                isMine ? 'chat-bubble--mine' : 'chat-bubble--other'
              }`}
            >
              {msg.text}
              <div className="chat-bubble__time">
                {format(new Date(msg.timestamp), 'HH:mm')}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-container">
        <input
          className="chat-input"
          placeholder="Сообщение..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="chat-send-btn" onClick={handleSend}>
          ➤
        </button>
      </div>
    </div>
  );
}