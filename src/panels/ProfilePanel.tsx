import React from 'react';
import { useAppStore } from '../store/store';
import { MomProfileView } from '../components/MomProfile';
import { DonationModal } from '../components/DonationModal';
import { useState } from 'react';

export function ProfilePanel() {
  const { myProfile, selectedMom, activePanel, setActivePanel, setSelectedMom } =
    useAppStore();
  const [showDonation, setShowDonation] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  // If viewing another mom's profile
  if (activePanel === 'mom-profile' && selectedMom) {
    return (
      <div className="scroll-content">
        <MomProfileView
          mom={selectedMom}
          onBack={() => setActivePanel('search')}
          onChat={() => {
            setActivePanel('chat');
          }}
          onVideoCall={() => {
            setActivePanel('chat');
            // Video will be triggered from ChatPanel
          }}
          onDonate={() => setShowDonation(true)}
        />
        {showDonation && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 200,
              display: 'flex',
              alignItems: 'flex-end',
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowDonation(false);
            }}
          >
            <div
              style={{
                background: 'white',
                borderRadius: '24px 24px 0 0',
                width: '100%',
                maxHeight: '85vh',
                overflow: 'auto',
              }}
            >
              <DonationModal
                recipient={selectedMom}
                onClose={() => setShowDonation(false)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Own profile
  if (!myProfile) {
    return (
      <div className="empty-state">
        <div className="empty-state__emoji">👤</div>
        <div className="empty-state__text">Профиль не создан</div>
      </div>
    );
  }

  return (
    <div className="scroll-content">
      <MomProfileView mom={myProfile} isOwnProfile />
      <div style={{ padding: '0 16px 20px' }}>
        <button
          className="btn-secondary"
          onClick={() => {
            // In a real app, open edit form
            alert('Редактирование профиля (TODO)');
          }}
        >
          ✏️ Редактировать профиль
        </button>
      </div>
    </div>
  );
}