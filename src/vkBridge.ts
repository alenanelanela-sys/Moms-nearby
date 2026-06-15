import vkBridge, { VKBridgeEvent } from '@vkontakte/vk-bridge';

// Initialize VK Bridge
vkBridge.send('VKWebAppInit');

export default vkBridge;

// Helper: Get VK user info
export async function getVKUserInfo() {
  try {
    const user = await vkBridge.send('VKWebAppGetUserInfo');
    return user;
  } catch (e) {
    console.error('Failed to get user info:', e);
    return null;
  }
}

// Helper: Get geolocation via VK Bridge
export async function getVKGeolocation(): Promise<{ lat: number; long: number } | null> {
  try {
    const data = await vkBridge.send('VKWebAppGetGeodata');
    if (data.available) {
      return { lat: data.lat, long: data.long };
    }
    return null;
  } catch (e) {
    console.error('Geolocation unavailable:', e);
    return null;
  }
}

// Helper: Get auth token
export async function getVKAuthToken(appId: number, scope: string = '') {
  try {
    const data = await vkBridge.send('VKWebAppGetAuthToken', {
      app_id: appId,
      scope,
    });
    return data.access_token;
  } catch (e) {
    console.error('Failed to get auth token:', e);
    return null;
  }
}

// Helper: Open VK Pay for donations
export async function openVKPay(amount: number, description: string, merchantId?: string) {
  try {
    const result = await vkBridge.send('VKWebAppOpenPayForm', {
      app_id: APP_ID,
      action: 'pay-to-service',
      params: {
        amount,
        description,
        action: 'pay-to-service',
        ...(merchantId && { merchant_id: merchantId }),
      },
    });
    return result;
  } catch (e) {
    console.error('VK Pay failed:', e);
    throw e;
  }
}

// Helper: Purchase votes (VK native currency)
export async function purchaseVotes(amount: number) {
  try {
    const result = await vkBridge.send('VKWebAppShowOrderBox', {
      type: 'item',
      item: JSON.stringify({
        title: 'Донат маме',
        price: amount,
        discount: 0,
        item_id: `donation_${amount}_${Date.now()}`,
      }),
    });
    return result;
  } catch (e) {
    console.error('Votes purchase failed:', e);
    throw e;
  }
}

// Helper: Share to wall
export async function shareToWall(message: string) {
  try {
    await vkBridge.send('VKWebAppShowWallPostBox', {
      message,
    });
  } catch (e) {
    console.error('Share failed:', e);
  }
}

// Helper: Taptic feedback
export async function tapticNotification(type: 'error' | 'success' | 'warning') {
  try {
    await vkBridge.send('VKWebAppTapticNotificationOccurred', { type });
  } catch (_) {}
}

// Helper: Set app theme in status bar
export async function setViewSettings(statusBarStyle: 'dark' | 'light') {
  try {
    await vkBridge.send('VKWebAppSetViewSettings', {
      status_bar_style: statusBarStyle,
      action_bar_color: '#ffffff',
    });
  } catch (_) {}
}

export const APP_ID = 51820000; // Replace with your real VK App ID