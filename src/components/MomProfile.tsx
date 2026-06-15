import React from 'react';
import { MomProfile as MomProfileType, INTEREST_LABELS } from '../types';
import { differenceInMonths } from 'date-fns';

interface Props {
  mom: MomProfileType;
  isOwnProfile?: boolean;
  onChat?: () => void;
  onVideoCall?: () => void;
  onDonate?: () => void;
  onBack?: () => void;
}

function babyAgeLabel(birthDate: string): string {
  const months = differenceInMonths(new Date(), new Date(birthDate));
  if (months < 1) return 'новорождённый';
  if (months < 12) return `${months} мес.`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) return `${years} г.`;
  return `${years} г. ${rem} мес.`;
}

export function MomProfileView({
  mom,
  isOwnProfile,
  onChat,
  onVideoCall,
  onDonate,
  onBack,
}: Props) {
  return (
    <div>
      <div className="profile-header">
        {onBack && (
          <button
            onClick={onBack}
            style={{
              alignSelf: 'flex-start',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              borderRadius: 10,
              padding: '6px 14px',
              cursor: 'pointer',
              marginBottom: 12,
              fontSize: 14,
            }}
          >
            ← Назад
          </button>
        )}
        <img src={mom.avatar} alt={mom.firstName} className="profile-avatar" />
        <div className="profile-name">
          {mom.firstName} {mom.lastName}
        </div>
        <div className="profile-city">📍 {mom.cityName}</div>
        {mom.distanceKm !== undefined && (
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>
            {mom.distanceKm < 1
              ? `${Math.round(mom.distanceKm * 1000)} м от вас`
              : `${mom.distanceKm.toFixed(1)} км от вас`}
          </div>
        )}
      </div>

      {!isOwnProfile && (
        <div className="profile-actions">
          <button className="btn-primary" onClick={onChat}>
            💬 Написать
          </button>
          <button className="btn-secondary" onClick={onVideoCall}>
            📹 Видео
          </button>
          <button className="btn-secondary" onClick={onDonate}>
            🎁 Донат
          </button>
        </div>
      )}

      {/* Bio */}
      <div className="profile-section">
        <h3>О себе</h3>
        <p style={{ fontSize: 14, lineHeight: 1.5, color: '#555' }}>
          {mom.bio || 'Пока ничего не написано 😊'}
        </p>
      </div>

      {/* Babies */}
      <div className="profile-section">
        <h3>Дети 👶</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {mom.babies.map((baby) => (
            <div
              key={baby.id}
              style={{
                background: '#FCE4F3',
                borderRadius: 12,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 28 }}>
                {baby.gender === 'boy' ? '👦' : '👧'}
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{baby.name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>
                  {babyAgeLabel(baby.birthDate)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div className="profile-section">
        <h3>Интересы 💡</h3>
        <div className="filter-chips">
          {mom.interests.map((interest) => (
            <span key={interest} className="filter-chip filter-chip--active">
              {INTEREST_LABELS[interest]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}