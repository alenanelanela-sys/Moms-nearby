export interface VKUser {
  id: number;
  first_name: string;
  last_name: string;
  photo_200: string;
  city?: {
    id: number;
    title: string;
  };
}

export interface MomProfile {
  id: string;
  vkId: number;
  firstName: string;
  lastName: string;
  avatar: string;
  bio: string;
  latitude: number;
  longitude: number;
  cityName: string;
  interests: Interest[];
  babies: Baby[];
  isOnline: boolean;
  lastSeen: string;
  distanceKm?: number;
  createdAt: string;
}

export interface Baby {
  id: string;
  name: string;
  birthDate: string; // ISO
  gender: 'boy' | 'girl';
}

export type Interest =
  | 'walking'
  | 'breastfeeding'
  | 'crafts'
  | 'cooking'
  | 'fitness'
  | 'yoga'
  | 'reading'
  | 'gardening'
  | 'photography'
  | 'music'
  | 'travel'
  | 'eco'
  | 'montessori'
  | 'swimming'
  | 'development';

export const INTEREST_LABELS: Record<Interest, string> = {
  walking: '🚶‍♀️ Прогулки',
  breastfeeding: '🤱 Грудное вскармливание',
  crafts: '🎨 Рукоделие',
  cooking: '🍳 Кулинария',
  fitness: '💪 Фитнес',
  yoga: '🧘 Йога',
  reading: '📚 Чтение',
  gardening: '🌱 Садоводство',
  photography: '📷 Фотография',
  music: '🎵 Музыка',
  travel: '✈️ Путешествия',
  eco: '♻️ Эко-жизнь',
  montessori: '🧒 Монтессори',
  swimming: '🏊 Плавание',
  development: '🧠 Раннее развитие',
};

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  type: 'text' | 'image' | 'system';
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: string;
}

export interface SearchFilters {
  maxDistanceKm: number;
  interests: Interest[];
  babyAgeMinMonths: number;
  babyAgeMaxMonths: number;
}

export interface DonationPayload {
  recipientId: string;
  amount: number;
  currency: 'RUB' | 'votes';
  message?: string;
}

export interface GeoPosition {
  latitude: number;
  longitude: number;
}