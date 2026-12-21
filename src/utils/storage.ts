import type {AppSettings, GameHistoryRecord, NotificationLogItem} from '../types';

const SETTINGS_KEY = 'pantom_dowr_settings';
const HISTORY_KEY = 'pantom_dowr_history';
const NOTIF_LOG_KEY = 'pantom_dowr_notif_log';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  vibrateEnabled: true,
  avoidRepeats: true,
  notifications: {
    enabled: false,
    dailyWordReminder: true,
    weekendPartyReminder: true,
    reminderTime: '21:00',
    reminderDays: [4, 5], // پنج‌شنبه و جمعه
  },
  ads: {
    bannersEnabled: true,
    activeNetwork: 'tapsell',
    adUnitIds: {
      tapsell: '',
      adivery: '',
      yektanet: '',
      admob: '',
      bazaar: '',
    },
    appIds: {
      tapsell: '',
      adivery: '',
      yektanet: '',
      admob: '',
      bazaar: '',
    },
    testMode: true,
    bannerPosition: 'bottom',
    houseAdFallback: true,
  },
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...(parsed.notifications ?? {}),
      },
      ads: {
        ...DEFAULT_SETTINGS.ads,
        ...(parsed.ads ?? {}),
        adUnitIds: {
          ...DEFAULT_SETTINGS.ads.adUnitIds,
          ...(parsed.ads?.adUnitIds ?? {}),
        },
        appIds: {
          ...DEFAULT_SETTINGS.ads.appIds,
          ...(parsed.ads?.appIds ?? {}),
        },
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem('pantom_dowr_theme', settings.theme);
  } catch {
    // ignore quota errors
  }
}

export function loadGameHistory(): GameHistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addGameHistory(record: GameHistoryRecord): GameHistoryRecord[] {
  const next = [record, ...loadGameHistory()].slice(0, 40);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearGameHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function loadNotifLog(): NotificationLogItem[] {
  try {
    const raw = localStorage.getItem(NOTIF_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendNotifLog(item: NotificationLogItem): NotificationLogItem[] {
  const next = [item, ...loadNotifLog()].slice(0, 15);
  try {
    localStorage.setItem(NOTIF_LOG_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
