import React, { useState } from 'react';
import { useAppStore } from '../store/store';
import { useChat } from '../hooks/useChat';
import { TextChat } from '../components/TextChat';
import { VideoChat } from '../components/VideoChat';

export function ChatPanel() {
  const { myProfile, selectedMom, setActivePanel, messages } = useAppStore();
  const { sendMessage } = useChat();
  const [showVideo, setShowVideo] = useState(false);

  if (!myProfile || !selectedMom) {
    return (
      <div className="empty-state">
        <p>Чат не найден</p>
      </div>
    );
  }

  if (showVideo) {
    return (
      <VideoChat
        myProfileId={myProfile.id}
        partnerProfileId={selectedMom.id}
        onEnd={() => setShowVideo(false)}
      />
    );
  }

  return (
    <TextChat
      messages={messages}
      myProfileId={myProfile.id}
      onSend={sendMessage}
      onBack={() => setActivePanel('chats')}
      partnerName={`${selectedMom.firstName} ${selectedMom.lastName}`}
      partnerAvatar={selectedMom.avatar}
      onVideoCall={() => setShowVideo(true)}
    />
  );
}