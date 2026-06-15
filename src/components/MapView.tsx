import React from 'react';
import { MomProfile } from '../types';

interface Props {
  moms: MomProfile[];
  centerLat: number;
  centerLon: number;
  radiusKm: number;
}

export function MapView({ moms, centerLat, centerLon, radiusKm }: Props) {
  // For a production app, integrate Yandex Maps or similar.
  // This is a visual placeholder showing the concept.
  return (
    <div className="map-container">
      <div
        style={{
          width: '100%',
          height: '100%',
          background: `url("https://static-maps.yandex.ru/1.x/?ll=${centerLon},${centerLat}&z=13&size=600,300&l=map&pt=${moms
            .slice(0, 10)
            .map(
              (m) =>
                `${m.longitude},${m.latitude},pm2rdl`
            )
            .join('~')}") center/cover no-repeat`,
          borderRadius: 'inherit',
          position: 'relative',
        }}
      >
        {/* Fallback text if no Yandex key */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            background: 'rgba(255,255,255,0.9)',
            borderRadius: 8,
            padding: '4px 10px',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          📍 {moms.length} мам в радиусе {radiusKm} км
        </div>
      </div>
    </div>
  );
}