import React from 'react';
import { useAppStore } from './store/store';
import { useVKUser } from './hooks/useVKUser';
import { useGeolocation } from './hooks/useGeolocation';
import { Layout } from './components/Layout';
import { OnboardingPanel } from './components/OnboardingPanel';
import { HomePanel } from './panels/HomePanel';
import { SearchPanel } from './panels/SearchPanel';
import { ChatListPanel } from './panels/ChatListPanel';
import { ChatPanel } from './panels/ChatPanel';
import { ProfilePanel } from './panels/ProfilePanel';
import './styles/app.css';

export default function App() {
  const { isLoading, onboardingDone, activePanel } = useAppStore();

  // Initialize VK user & profile
  useVKUser();

  // Initialize geolocation
  useGeolocation();

  // Loading state
  // if (isLoading) {
  //   return (
  //     <div className="onboarding">
  //       <div className="spinner" />
  //       <p style={{ marginTop: 16, color: '#888' }}>Загрузка...</p>
  //     </div>
  //   );
  // }

  // Onboarding
  if (!onboardingDone) {
    return <OnboardingPanel />;
  }

  // Main app
  const renderPanel = () => {
    switch (activePanel) {
      case 'home':
        return <HomePanel />;
      case 'search':
        return <SearchPanel />;
      case 'chats':
        return <ChatListPanel />;
      case 'chat':
        return <ChatPanel />;
      case 'profile':
      case 'mom-profile':
        return <ProfilePanel />;
      default:
        return <HomePanel />;
    }
  };

  // Chat panel has its own layout (no bottom tabs)
  if (activePanel === 'chat') {
    return renderPanel();
  }

  return <Layout>{renderPanel()}</Layout>;
}