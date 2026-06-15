import React from 'react';
import { useAppStore } from '../store/store';
import { DonationModal } from '../components/DonationModal';

export function DonationPanel() {
  const { selectedMom, setActivePanel } = useAppStore();

  if (!selectedMom) {
    return (
      <div className="empty-state">
        <div className="empty-state__emoji">🎁</div>
        <div className="empty-state__text">Выберите маму для доната</div>
        <button
          className="btn-primary"
          style={{ marginTop: 16, width: 'auto', padding: '12px 32px' }}
          onClick={() => setActivePanel('search')}
        >
          Перейти к поиску
        </button>
      </div>
    );
  }

  return (
    <DonationModal
      recipient={selectedMom}
      onClose={() => setActivePanel('home')}
    />
  );
}