import React from 'react';
import { useAppStore } from '../store/store';
import { Interest, INTEREST_LABELS } from '../types';

interface Props {
  onApply: () => void;
}

const ALL_INTERESTS: Interest[] = Object.keys(INTEREST_LABELS) as Interest[];

export function MomFilters({ onApply }: Props) {
  const { filters, setFilters } = useAppStore();

  const toggleInterest = (interest: Interest) => {
    const current = filters.interests;
    if (current.includes(interest)) {
      setFilters({ interests: current.filter((i) => i !== interest) });
    } else {
      setFilters({ interests: [...current, interest] });
    }
  };

  return (
    <div className="filters-section">
      {/* Distance */}
      <div className="filter-group">
        <label>
          📍 Расстояние: до {filters.maxDistanceKm} км
        </label>
        <input
          type="range"
          className="range-slider"
          min={1}
          max={50}
          value={filters.maxDistanceKm}
          onChange={(e) => setFilters({ maxDistanceKm: +e.target.value })}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#888' }}>
          <span>1 км</span>
          <span>50 км</span>
        </div>
      </div>

      {/* Baby age */}
      <div className="filter-group">
        <label>
          👶 Возраст малыша: {filters.babyAgeMinMonths}–{filters.babyAgeMaxMonths} мес.
        </label>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 12 }}>от</span>
          <input
            type="range"
            className="range-slider"
            min={0}
            max={36}
            value={filters.babyAgeMinMonths}
            onChange={(e) => {
              const v = +e.target.value;
              if (v <= filters.babyAgeMaxMonths) {
                setFilters({ babyAgeMinMonths: v });
              }
            }}
          />
          <span style={{ fontSize: 12 }}>до</span>
          <input
            type="range"
            className="range-slider"
            min={0}
            max={36}
            value={filters.babyAgeMaxMonths}
            onChange={(e) => {
              const v = +e.target.value;
              if (v >= filters.babyAgeMinMonths) {
                setFilters({ babyAgeMaxMonths: v });
              }
            }}
          />
        </div>
      </div>

      {/* Interests */}
      <div className="filter-group">
        <label>💡 Интересы</label>
        <div className="filter-chips">
          {ALL_INTERESTS.map((interest) => (
            <button
              key={interest}
              className={`filter-chip ${
                filters.interests.includes(interest) ? 'filter-chip--active' : ''
              }`}
              onClick={() => toggleInterest(interest)}
            >
              {INTEREST_LABELS[interest]}
            </button>
          ))}
        </div>
      </div>

      <button className="btn-primary" onClick={onApply}>
        Найти мам 🔍
      </button>
    </div>
  );
}