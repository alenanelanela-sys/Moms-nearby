import React, { useEffect } from 'react';
import { useAppStore } from '../store/store';
import { useMoms } from '../hooks/useMoms';
import { MomList } from '../components/MomList';
import { MapView } from '../components/MapView';
import { shareToWall } from '../vkBridge';

export function HomePanel() {
  const { myProfile, position, moms, setActivePanel, setSelectedMom, filters } = useAppStore();
  const { fetchMoms } = useMoms();

  useEffect(() => {
    if (position) {
      fetchMoms();
    }
  }, [position]);

  const handleShare = () => {
    shareToWall(
      '👩‍👧‍👦 Присоединяйтесь к «МамыРядом» — находите мам по соседству для прогулок и общения! #МамыРядом'
    );
  };

  return (
    <div className="scroll-content">
      <div className="gradient-header">
        <h1>👩‍👧‍👦 МамыРядом</h1>
        <p>
          {myProfile
            ? `Привет, ${myProfile.firstName}! Найдено мам рядом: ${moms.length}`
            : 'Находите мам для прогулок и общения'}
        </p>
      </div>

      {/* Quick map */}
      {position && moms.length > 0 && (
        <div style={{ padding: '0 16px' }}>
          <MapView
            moms={moms}
            centerLat={position.latitude}
            centerLon={position.longitude}
            radiusKm={filters.maxDistanceKm}
          />
        </div>
      )}

      {/* Quick actions */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          padding: '12px 16px',
        }}
      >
        <button
          className="btn-primary"
          style={{ flex: 1, padding: 12, fontSize: 14 }}
          onClick={() => setActivePanel('search')}
        >
          🔍 Найти мам
        </button>
        <button
          className="btn-secondary"
          style={{ flex: 1, padding: 12, fontSize: 14 }}
          onClick={handleShare}
        >
          📢 Поделиться
        </button>
      </div>

      {/* Nearby moms */}
      <div style={{ padding: '8px 16px 4px' }}>
        <h3 style={{ fontSize: 18, fontWeight: 600 }}>Мамы рядом с вами</h3>
      </div>

      <MomList
        moms={moms.slice(0, 10)}
        onSelectMom={(mom) => {
          setSelectedMom(mom);
          setActivePanel('mom-profile');
        }}
        emptyText="Включите геолокацию, чтобы видеть мам рядом"
      />
    </div>
  );
}