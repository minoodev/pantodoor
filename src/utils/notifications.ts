import {getDailyWord} from '../data/wordBank';
import type {NotificationLogItem} from '../types';
import {appendNotifLog} from './storage';

export type NotifPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotifPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotifPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export async function sendGameNotification(
  title: string,
  body: string,
  onInAppFallback?: (item: NotificationLogItem) => void
): Promise<NotificationLogItem> {
  const item: NotificationLogItem = {
    id: `n_${Date.now()}`,
    title,
    body,
    timeIso: new Date().toISOString(),
    deliveredVia: 'in-app',
  };

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      let isTopLevel = false;
      try {
        isTopLevel = window.self === window.top;
      } catch {
        isTopLevel = false;
      }
      if (isTopLevel && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && 'showNotification' in reg) {
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            dir: 'rtl',
            lang: 'fa',
            tag: 'pantom-dowr-reminder',
          });
          item.deliveredVia = 'system';
          appendNotifLog(item);
          return item;
        }
      }
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
        dir: 'rtl',
        lang: 'fa',
      });
      item.deliveredVia = 'system';
      appendNotifLog(item);
      return item;
    } catch {
      // fall through to in-app notification toast
    }
  }

  appendNotifLog(item);
  onInAppFallback?.(item);
  return item;
}

export function buildDailyWordNotification(): {title: string; body: string} {
  const word = getDailyWord();
  return {
    title: 'کلمه امروز در پانتوم دور',
    body: `می‌توانی «${word.text}» را بدون حرف زدن اجرا کنی؟ امشب با بچه‌ها امتحانش کن!`,
  };
}

export function buildPartyReminderNotification(): {title: string; body: string} {
  return {
    title: 'وقت دورهمی شبانه است!',
    body: 'پانتومیم یا دُور تا ۱۰ نفر؟ همین حالا یک رقابت سریع راه بینداز.',
  };
}
