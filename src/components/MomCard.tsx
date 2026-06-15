import React from 'react';
import { MomProfile, INTEREST_LABELS } from '../types';
import { differenceInMonths } from 'date-fns';

interface Props {
  mom: MomProfile;
  onClick: (mom: MomProfile) => void;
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

export function MomCard({ mom, onClick }: Props) {
  return (
    <div className="mom-card" onClick={() => onClick(mom)}>
      <img
        src={mom.avatar || 'https://vk.com/images/camera_200.png'}
        alt={mom.firstName}
        className="mom-card__avatar"
      />
      <div className="mom-card__info">
        <div className="mom-card__name">
          {mom.firstName} {mom.lastName}
          {mom.isOnline && <span className="mom-card__online" />}
        </div>
        <div className="mom-card__city">📍 {mom.cityName}</div>
        {mom.distanceKm !== undefined && (
          <div className="mom-card__distance">
            {mom.distanceKm < 1
              ? `${Math.round(mom.distanceKm * 1000)} м от вас`
              : `${mom.distanceKm.toFixed(1)} км от вас`}
          </div>
        )}
        <div className="mom-card__babies">
          {mom.babies.map((baby) => (
            <span key={baby.id} className="baby-badge">
              {baby.gender === 'boy' ? '👦' : '👧'} {baby.name},{' '}
              {babyAgeLabel(baby.birthDate)}
            </span>
          ))}
        </div>
        <div className="mom-card__interests">
          {mom.interests.slice(0, 4).map((interest) => (
            <span key={interest} className="interest-chip">
              {INTEREST_LABELS[interest]}
            </span>
          ))}
          {mom.interests.length > 4 && (
            <span className="interest-chip">+{mom.interests.length - 4}</span>
          )}
        </div>
      </div>
    </div>
  );
}