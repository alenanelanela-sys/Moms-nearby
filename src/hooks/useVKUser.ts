import { useEffect } from 'react';
import { useAppStore } from '../store/store';
import { getVKUserInfo, setViewSettings } from '../vkBridge';
import { getMyProfile } from '../api/api';

export function useVKUser() {
  const { setVkUser, setMyProfile, setIsLoading, setOnboardingDone } = useAppStore();

  useEffect(() => {
    let mounted = true;

    async function init() {
      setIsLoading(true);
      setViewSettings('dark');

      const user = await getVKUserInfo();
      if (!mounted) return;

      if (user) {
        setVkUser(user);

        // Check if profile exists
        const profile = await getMyProfile(user.id);
        if (!mounted) return;

        if (profile) {
          setMyProfile(profile);
          setOnboardingDone(true);
        }
      }

      setIsLoading(false);
    }

    init();

    return () => {
      mounted = false;
    };
  }, []);
}