import React, { useState } from 'react';
import { useAppStore } from '../store/store';
import { useMoms } from '../hooks/useMoms';
import { MomFilters } from '../components/MomFilters';
import { MomList } from '../components/MomList';

export function SearchPanel() {
  const { moms, setSelectedMom, setActivePanel } = useAppStore();
  const { fetchMoms } = useMoms();
  const [showFilters, setShowFilters] = useState(true);

  const handleApplyFilters = () => {
    fetchMoms();
    setShowFilters(false);
  };

  return (
    <div className="scroll-content">
      <div className="gradient-header">
        <h1>🔍 Поиск мам</h1>
        <p>Настройте фильтры для точного поиска</p>
      </div>

      <div style={{ padding: '12px 16px' }}>
        <button
          className="btn-secondary"
          style={{ fontSize: 14, padding: 10 }}
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? '▲ Скрыть фильтры' : '▼ Показать фильтры'}
        </button>
      </div>

      {showFilters && <MomFilters onApply={handleApplyFilters} />}

      {!showFilters && (
        <>
          <div style={{ padding: '4px 16px' }}>
            <p style={{ fontSize: 14, color: '#888' }}>
              Найдено: {moms.length} мам
            </p>
          </div>
          <MomList
            moms={moms}
            onSelectMom={(mom) => {
              setSelectedMom(mom);
              setActivePanel('mom-profile');
            }}
          />
        </>
      )}
    </div>
  );
}