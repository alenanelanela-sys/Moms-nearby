import { useEffect, useCallback } from 'react';
import { useAppStore } from '../store/store';
import { getVKGeolocation } from '../vkBridge';

export function useGeolocation() {
  const { position, setPosition } = useAppStore();

  const requestGeolocation = useCallback(async () => {
    const geo = await getVKGeolocation();
    if (geo) {
      setPosition({ latitude: geo.lat, longitude: geo.long });
    } else {
      // Fallback: browser Geolocation API
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setPosition({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
          },
          (err) => {
            console.error('Browser geolocation error:', err);
            // Default to Moscow center
            setPosition({ latitude: 55.7558, longitude: 37.6173 });
          }
        );
      }
    }
  }, [setPosition]);

  useEffect(() => {
    if (!position) {
      requestGeolocation();
    }
  }, [position, requestGeolocation]);

  return { position, requestGeolocation };
}