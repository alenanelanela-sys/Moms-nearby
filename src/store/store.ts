import { create } from 'zustand';
import {
  MomProfile,
  Chat,
  ChatMessage,
  SearchFilters,
  GeoPosition,
  VKUser,
} from '../types';

interface AppState {
  // VK user
  vkUser: VKUser | null;
  setVkUser: (user: VKUser | null) => void;

  // Current mom profile
  myProfile: MomProfile | null;
  setMyProfile: (profile: MomProfile | null) => void;

  // Geo
  position: GeoPosition | null;
  setPosition: (pos: GeoPosition | null) => void;

  // Search
  filters: SearchFilters;
  setFilters: (filters: Partial<SearchFilters>) => void;

  // Moms list
  moms: MomProfile[];
  setMoms: (moms: MomProfile[]) => void;

  // Chats
  chats: Chat[];
  setChats: (chats: Chat[]) => void;

  currentChat: Chat | null;
  setCurrentChat: (chat: Chat | null) => void;

  messages: ChatMessage[];
  setMessages: (msgs: ChatMessage[]) => void;
  addMessage: (msg: ChatMessage) => void;

  // Navigation
  activePanel: string;
  setActivePanel: (panel: string) => void;

  // Selected profile
  selectedMom: MomProfile | null;
  setSelectedMom: (mom: MomProfile | null) => void;

  // Loading
  isLoading: boolean;
  setIsLoading: (v: boolean) => void;

  // Onboarding complete
  onboardingDone: boolean;
  setOnboardingDone: (v: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  vkUser: null,
  setVkUser: (user) => set({ vkUser: user }),

  myProfile: null,
  setMyProfile: (profile) => set({ myProfile: profile }),

  position: null,
  setPosition: (pos) => set({ position: pos }),

  filters: {
    maxDistanceKm: 10,
    interests: [],
    babyAgeMinMonths: 0,
    babyAgeMaxMonths: 36,
  },
  setFilters: (f) =>
    set((state) => ({ filters: { ...state.filters, ...f } })),

  moms: [],
  setMoms: (moms) => set({ moms }),

  chats: [],
  setChats: (chats) => set({ chats }),

  currentChat: null,
  setCurrentChat: (chat) => set({ currentChat: chat }),

  messages: [],
  setMessages: (msgs) => set({ messages: msgs }),
  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),

  activePanel: 'home',
  setActivePanel: (panel) => set({ activePanel: panel }),

  selectedMom: null,
  setSelectedMom: (mom) => set({ selectedMom: mom }),

  isLoading: false,
  setIsLoading: (v) => set({ isLoading: v }),

  onboardingDone: false,
  setOnboardingDone: (v) => set({ onboardingDone: v }),
}));