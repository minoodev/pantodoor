import {
  Bell,
  Check,
  Copy,
  Download,
  Megaphone,
  Moon,
  Send,
  Smartphone,
  Sun,
  Trash2,
  Volume2,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {formatFaNumber} from '../data/wordBank';
import type {AdNetworkId, AppSettings, NotificationLogItem} from '../types';
import {
  buildDailyWordNotification,
  buildPartyReminderNotification,
  getNotificationPermission,
  requestNotificationPermission,
  sendGameNotification,
} from '../utils/notifications';
import {clearGameHistory, loadNotifLog} from '../utils/storage';
import {AD_NETWORK_LABELS, AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onHistoryCleared: () => void;
  onToast: (message: string) => void;
  onInAppNotif: (item: NotificationLogItem) => void;
}

const WEEK_DAYS = [
  {id: 6, label: 'ش'},
  {id: 0, label: 'ی'},
  {id: 1, label: 'د'},
  {id: 2, label: 'س'},
  {id: 3, label: 'چ'},
  {id: 4, label: 'پ'},
  {id: 5, label: 'ج'},
];

const PACKAGE_NAME = 'ir.blpsoft.pantomdoor';

export function SettingsView({
  settings,
  onUpdateSettings,
  onHistoryCleared,
  onToast,
  onInAppNotif,
}: SettingsViewProps) {
  const [notifPerm, setNotifPerm] = useState(getNotificationPermission());
  const [notifLog, setNotifLog] = useState<NotificationLogItem[]>(() => loadNotifLog());
  const [copiedCode, setCopiedCode] = useState(false);

  const activeNet = settings.ads.activeNetwork;
  const activeUnitId = settings.ads.adUnitIds[activeNet] || '';
  const activeAppId = settings.ads.appIds[activeNet] || '';

  const integrationSnippet = useMemo(() => {
    return `// Package: ${PACKAGE_NAME}
// Ad Network: ${AD_NETWORK_LABELS[activeNet].en}
window.PantomDowrAds = {
  renderBanner(el, network, unitId, appId) {
    // ${activeNet === 'tapsell' ? 'TapsellPlus.requestStandardBannerAd(...)' : activeNet === 'adivery' ? 'AdiveryBannerAdView.loadAd(unitId)' : activeNet === 'admob' ? 'AdView.loadAd(AdRequest)' : 'AndroidBridge.showBanner(network, unitId, appId)'}
    console.log('Banner ready:', { package: '${PACKAGE_NAME}', network, unitId, appId });
  }
};`;
  }, [activeNet]);

  const handleRequestNotif = async () => {
    const res = await requestNotificationPermission();
    setNotifPerm(res);
    if (res === 'granted') {
      onUpdateSettings({
        ...settings,
        notifications: {...settings.notifications, enabled: true},
      });
      onToast('مجوز ارسال اعلان فعال شد.');
    } else if (res === 'denied') {
      onToast('مجوز اعلان در مرورگر مسدود است؛ از تنظیمات گوشی فعال کنید.');
    } else {
      onToast('اعلان‌های درون‌برنامه‌ای آماده استفاده هستند.');
    }
  };

  const handleSendTest = async (kind: 'daily' | 'party') => {
    const payload =
      kind === 'daily' ? buildDailyWordNotification() : buildPartyReminderNotification();
    const sent = await sendGameNotification(payload.title, payload.body, onInAppNotif);
    setNotifLog(loadNotifLog());
    onToast(
      sent.deliveredVia === 'system'
        ? 'اعلان روی دستگاه ارسال شد!'
        : 'اعلان آزمایشی درون برنامه نمایش داده شد.'
    );
  };

  const toggleDay = (dayId: number) => {
    const exists = settings.notifications.reminderDays.includes(dayId);
    const nextDays = exists
      ? settings.notifications.reminderDays.filter((d) => d !== dayId)
      : [...settings.notifications.reminderDays, dayId];
    onUpdateSettings({
      ...settings,
      notifications: {...settings.notifications, reminderDays: nextDays},
    });
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(integrationSnippet);
      setCopiedCode(true);
      onToast('کد ادغام تبلیغات کپی شد.');
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onToast('کپی خودکار در دسترس نبود.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14 space-y-6">
      <div className="game-card bg-gradient-to-l from-[#359EFF] to-[#1F7AE0] border-[#8ECBFF] border-b-[#1355A3] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#FFF3B0]">
            پکیج اندروید: <span className="font-mono">{PACKAGE_NAME}</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl drop-shadow mt-0.5">
            تنظیمات، اعلان و تبلیغات
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/pantomdoor-android-kotlin.zip"
            download="pantomdoor-android-kotlin.zip"
            className="game-btn game-btn-green inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold px-4 py-2.5 text-sm min-h-[48px] whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>دانلود سورس Kotlin و GitHub Action</span>
          </a>
          <PWAInstallButton />
        </div>
      </div>

      {/* Appearance & Audio */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[#1E3085] dark:text-[#748FFC]" />
          <span>ظاهر، صدا و رفتار بازی</span>
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                theme: settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#1C2334] cursor-pointer"
          >
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {settings.theme === 'dark' ? 'حالت تاریک' : 'حالت روشن'}
            </span>
            {settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#748FFC]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({...settings, soundEnabled: !settings.soundEnabled})
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#1C2334] cursor-pointer"
          >
            <span className="text-sm font-semibold text-slate-900 dark:text-white">افکت‌های صوتی</span>
            <span className={`text-xs font-bold ${settings.soundEnabled ? 'text-[#0CA678]' : 'text-slate-400'}`}>
              {settings.soundEnabled ? 'روشن' : 'خاموش'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({...settings, vibrateEnabled: !settings.vibrateEnabled})
            }
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#1C2334] cursor-pointer"
          >
            <span className="text-sm font-semibold text-slate-900 dark:text-white">لرزش لمسی</span>
            <span className={`text-xs font-bold ${settings.vibrateEnabled ? 'text-[#0CA678]' : 'text-slate-400'}`}>
              {settings.vibrateEnabled ? 'روشن' : 'خاموش'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearGameHistory();
              onHistoryCleared();
              onToast('تاریخچه بازی‌ها پاک شد.');
            }}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-[#E03131] cursor-pointer"
          >
            <span className="text-sm font-semibold">پاک کردن تاریخچه</span>
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Active Push / Local Notifications */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#E8590C]" />
              <span>اعلان‌ها و یادآورهای فعال (نوتیفیکیشن)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              وضعیت مجوز دستگاه:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {notifPerm === 'granted'
                  ? 'فعال'
                  : notifPerm === 'denied'
                  ? 'مسدود شده'
                  : notifPerm === 'unsupported'
                  ? 'حالت درون‌برنامه‌ای'
                  : 'هنوز درخواست نشده'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRequestNotif()}
            className="game-btn game-btn-orange min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            {notifPerm === 'granted' ? 'مجوز فعال است' : 'فعال‌سازی اعلان'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  notifications: {
                    ...settings.notifications,
                    dailyWordReminder: !settings.notifications.dailyWordReminder,
                  },
                })
              }
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#1C2334] flex items-center justify-between gap-3 cursor-pointer text-right"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">کلمه روزانه</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">ارسال چالش یک کلمه تازه هر روز</p>
              </div>
              <span className={`text-xs font-bold shrink-0 ${settings.notifications.dailyWordReminder ? 'text-[#0CA678]' : 'text-slate-400'}`}>
                {settings.notifications.dailyWordReminder ? 'فعال' : 'خاموش'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  notifications: {
                    ...settings.notifications,
                    weekendPartyReminder: !settings.notifications.weekendPartyReminder,
                  },
                })
              }
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#1C2334] flex items-center justify-between gap-3 cursor-pointer text-right"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">یادآور دورهمی شبانه</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">اطلاع‌رسانی در شب‌های مهمانی انتخابی</p>
              </div>
              <span className={`text-xs font-bold shrink-0 ${settings.notifications.weekendPartyReminder ? 'text-[#0CA678]' : 'text-slate-400'}`}>
                {settings.notifications.weekendPartyReminder ? 'فعال' : 'خاموش'}
              </span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ساعت یادآور
              </span>
              <input
                type="time"
                value={settings.notifications.reminderTime}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    notifications: {...settings.notifications, reminderTime: e.target.value},
                  })
                }
                className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-[#1F2638] px-3 text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                روزهای فعال
              </span>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEK_DAYS.map((day) => {
                  const active = settings.notifications.reminderDays.includes(day.id);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleDay(day.id)}
                      className={`min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#E8590C] text-white'
                          : 'bg-slate-100 dark:bg-[#1F2638] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleSendTest('daily')}
                className="min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#1F2638] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>تست کلمه روزانه</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSendTest('party')}
                className="min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#1F2638] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>تست یادآور شبانه</span>
              </button>
            </div>
          </div>
        </div>

        {notifLog.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              آخرین اعلان‌های ارسالی ({formatFaNumber(notifLog.length)})
            </p>
            <div className="space-y-1.5">
              {notifLog.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#1C2334] flex items-center justify-between gap-3"
                >
                  <span className="truncate text-slate-800 dark:text-slate-200 font-medium">
                    {item.title} — {item.body}
                  </span>
                  <span className="text-[11px] text-slate-500 shrink-0">
                    {item.deliveredVia === 'system' ? 'سیستمی' : 'درون‌برنامه'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Banner Ads & Android Store Configuration */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#1E3085] dark:text-[#748FFC]" />
              <span>مدیریت تبلیغات بنری (تپسل، ادوری، یکتانت، AdMob، بازار)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              این برنامه کاملاً رایگان است و جایگاه‌های بنری استاندارد برای کسب درآمد آماده اتصال هستند.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                ads: {...settings.ads, bannersEnabled: !settings.ads.bannersEnabled},
              })
            }
            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold cursor-pointer ${
              settings.ads.bannersEnabled
                ? 'bg-[#0CA678] text-white'
                : 'bg-slate-200 dark:bg-[#232B3E] text-slate-700 dark:text-slate-300'
            }`}
          >
            {settings.ads.bannersEnabled ? 'بنرها فعال' : 'بنرها خاموش'}
          </button>
        </div>

        {/* Network picker */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(Object.keys(AD_NETWORK_LABELS) as AdNetworkId[]).map((net) => {
            const active = activeNet === net;
            return (
              <button
                key={net}
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    ads: {...settings.ads, activeNetwork: net},
                  })
                }
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'border-[#1E3085] dark:border-[#5C7CFA] bg-indigo-50/70 dark:bg-indigo-950/30 text-[#1E3085] dark:text-[#91A7FF]'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {AD_NETWORK_LABELS[net].name}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {AD_NETWORK_LABELS[activeNet].desc}
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              شناسه اپلیکیشن (App ID)
            </span>
            <input
              type="text"
              dir="ltr"
              value={activeAppId}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  ads: {
                    ...settings.ads,
                    appIds: {...settings.ads.appIds, [activeNet]: e.target.value},
                  },
                })
              }
              placeholder="مثال: ca-app-pub-xxxx یا کلید تپسل"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              شناسه جایگاه بنر (Banner Zone / Unit ID)
            </span>
            <input
              type="text"
              dir="ltr"
              value={activeUnitId}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  ads: {
                    ...settings.ads,
                    adUnitIds: {...settings.ads.adUnitIds, [activeNet]: e.target.value},
                  },
                })
              }
              placeholder="مثال: banner_bottom_main"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                ads: {...settings.ads, testMode: !settings.ads.testMode},
              })
            }
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#1F2638] text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            حالت نمایش: {settings.ads.testMode ? 'آزمایشی (Test Mode)' : 'زنده (Live SDK)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                ads: {...settings.ads, houseAdFallback: !settings.ads.houseAdFallback},
              })
            }
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#1F2638] text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            کادر جایگزین بنر: {settings.ads.houseAdFallback ? 'نمایش داده شود' : 'مخفی'}
          </button>
        </div>

        {/* Live Preview of Banner Slot */}
        <div className="pt-2 space-y-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            پیش‌نمایش زنده جایگاه بنر:
          </span>
          <AdBannerSlot config={settings.ads} placement="settings_preview" />
        </div>

        {/* Android WebView / Capacitor Bridge Snippet */}
        <div className="rounded-xl bg-[#0F172A] text-slate-100 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Smartphone className="w-4 h-4" />
              <span>کد پل اتصال به WebView اندروید ({PACKAGE_NAME})</span>
            </span>
            <button
              type="button"
              onClick={() => void handleCopySnippet()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'کپی شد' : 'کپی کد'}</span>
            </button>
          </div>
          <pre
            dir="ltr"
            className="text-[11px] leading-relaxed font-mono overflow-x-auto text-slate-300 text-left"
          >
            {integrationSnippet}
          </pre>
        </div>
      </section>
    </div>
  );
}
