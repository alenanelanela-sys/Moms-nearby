import React from 'react';
import { MomProfile } from '../types';
import { MomCard } from './MomCard';

interface Props {
  moms: MomProfile[];
  onSelectMom: (mom: MomProfile) => void;
  emptyText?: string;
}

export function MomList({ moms, onSelectMom, emptyText }: Props) {
  if (moms.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__emoji">🔍</div>
        <div className="empty-state__text">Никого не нашлось</div>
        <div className="empty-state__subtext">
          {emptyText || 'Попробуйте изменить фильтры или расширить радиус поиска'}
        </div>
      </div>
    );
  }

  return (
    <div>
      {moms.map((mom) => (
        <MomCard key={mom.id} mom={mom} onClick={onSelectMom} />
      ))}
    </div>
  );
}