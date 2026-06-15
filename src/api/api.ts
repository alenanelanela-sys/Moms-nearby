import { MomProfile, SearchFilters, Chat, ChatMessage, DonationPayload, Baby, Interest } from '../types';

const API_BASE = 'http://localhost:3001/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      'X-VK-Launch-Params': window.location.search.slice(1),
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// ---- Profile ----

export async function getMyProfile(vkId: number): Promise<MomProfile | null> {
  try {
    return await request<MomProfile>(`/profiles/${vkId}`);
  } catch {
    return null;
  }
}

export async function createProfile(data: {
  vkId: number;
  firstName: string;
  lastName: string;
  avatar: string;
  bio: string;
  latitude: number;
  longitude: number;
  cityName: string;
  interests: Interest[];
  babies: Omit<Baby, 'id'>[];
}): Promise<MomProfile> {
  return request<MomProfile>('/profiles', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProfile(
  profileId: string,
  data: Partial<MomProfile>
): Promise<MomProfile> {
  return request<MomProfile>(`/profiles/${profileId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function updateLocation(
  profileId: string,
  lat: number,
  lon: number
): Promise<void> {
  await request(`/profiles/${profileId}/location`, {
    method: 'PUT',
    body: JSON.stringify({ latitude: lat, longitude: lon }),
  });
}

// ---- Search ----

export async function searchMoms(
  lat: number,
  lon: number,
  filters: SearchFilters
): Promise<MomProfile[]> {
  return request<MomProfile[]>('/search', {
    method: 'POST',
    body: JSON.stringify({
      latitude: lat,
      longitude: lon,
      ...filters,
    }),
  });
}

// ---- Chats ----

export async function getChats(profileId: string): Promise<Chat[]> {
  return request<Chat[]>(`/chats?profileId=${profileId}`);
}

export async function createChat(
  profileId: string,
  otherProfileId: string
): Promise<Chat> {
  return request<Chat>('/chats', {
    method: 'POST',
    body: JSON.stringify({
      participants: [profileId, otherProfileId],
    }),
  });
}

export async function getChatMessages(
  chatId: string,
  page: number = 1
): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(`/chats/${chatId}/messages?page=${page}`);
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string
): Promise<ChatMessage> {
  return request<ChatMessage>(`/chats/${chatId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ senderId, text, type: 'text' }),
  });
}

// ---- Donations ----

export async function createDonation(payload: DonationPayload): Promise<{ id: string }> {
  return request<{ id: string }>('/donations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function confirmDonation(donationId: string, paymentData: any): Promise<void> {
  await request(`/donations/${donationId}/confirm`, {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
}