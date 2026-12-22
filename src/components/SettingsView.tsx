import {
  Bell,
  Check,
  Copy,
  Download,
  Megaphone,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Vibrate,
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
import {JewelFrame} from './JewelFrame';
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
      {/* Header Banner */}
      <JewelFrame tone="gold" innerClassName="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/game/badge_dor_ribbon.png"
            alt="آیکون دور"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] pointer-events-none"
            draggable={false}
          />
          <div>
            <p className="text-xs font-extrabold text-[#FFE047]">
              پکیج اندروید: <span className="font-mono">{PACKAGE_NAME}</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.45)] mt-0.5">
              تنظیمات، اعلان و تبلیغات
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/pantomdoor-android-kotlin.zip"
            download="pantomdoor-android-kotlin.zip"
            className="game-btn game-btn-green inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold px-4 py-2.5 text-sm min-h-[48px] whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>دانلود سورس اندروید (Kotlin)</span>
          </a>
          <a
            href="/pantomdoor-web-source.zip"
            download="pantomdoor-web-source.zip"
            className="game-btn game-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold px-4 py-2.5 text-sm min-h-[48px] whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>دانلود سورس نسخه وب (React)</span>
          </a>
          <PWAInstallButton />
        </div>
      </JewelFrame>

      {/* Audio & Behavior */}
      <JewelFrame tone="purple" innerClassName="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl text-white inline-flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#FFE047]" />
          <span>صدا، لرزش و رفتار بازی</span>
        </h2>

        <div className="grid sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({...settings, soundEnabled: !settings.soundEnabled})
            }
            className={`game-btn min-h-[56px] p-3.5 rounded-2xl flex items-center justify-between gap-2 cursor-pointer ${
              settings.soundEnabled ? 'game-btn-green' : 'game-btn-slate'
            }`}
          >
            <span className="text-sm font-extrabold inline-flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              <span>افکت‌های صوتی و آهنگ</span>
            </span>
            <span className="text-xs font-extrabold">
              {settings.soundEnabled ? 'روشن' : 'خاموش'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({...settings, vibrateEnabled: !settings.vibrateEnabled})
            }
            className={`game-btn min-h-[56px] p-3.5 rounded-2xl flex items-center justify-between gap-2 cursor-pointer ${
              settings.vibrateEnabled ? 'game-btn-blue' : 'game-btn-slate'
            }`}
          >
            <span className="text-sm font-extrabold inline-flex items-center gap-2">
              <Vibrate className="w-4 h-4" />
              <span>لرزش لمسی</span>
            </span>
            <span className="text-xs font-extrabold">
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
            className="game-btn game-btn-red min-h-[56px] p-3.5 rounded-2xl flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="text-sm font-extrabold">پاک کردن تاریخچه</span>
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </JewelFrame>

      {/* Active Push / Local Notifications */}
      <section className="stage-panel-gold p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-white inline-flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#FFE047]" />
              <span>اعلان‌ها و یادآورهای فعال (نوتیفیکیشن)</span>
            </h2>
            <p className="text-xs text-purple-200/80 mt-1">
              وضعیت مجوز دستگاه:{' '}
              <strong className="text-[#FFE047]">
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
            className="game-btn game-btn-gold min-h-[46px] px-5 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            {notifPerm === 'granted' ? 'مجوز فعال است' : 'فعال‌سازی اعلان'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-amber-400/25">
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
              className="w-full p-3.5 rounded-2xl bg-[#12072D]/80 border border-purple-400/35 flex items-center justify-between gap-3 cursor-pointer text-right hover:border-amber-300/60"
            >
              <div>
                <p className="text-sm font-extrabold text-white">کلمه روزانه</p>
                <p className="text-xs text-purple-200/70">ارسال چالش یک کلمه تازه هر روز</p>
              </div>
              <span className={`text-xs font-extrabold shrink-0 ${settings.notifications.dailyWordReminder ? 'text-[#4CF59F]' : 'text-purple-300/50'}`}>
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
              className="w-full p-3.5 rounded-2xl bg-[#12072D]/80 border border-purple-400/35 flex items-center justify-between gap-3 cursor-pointer text-right hover:border-amber-300/60"
            >
              <div>
                <p className="text-sm font-extrabold text-white">یادآور دورهمی شبانه</p>
                <p className="text-xs text-purple-200/70">اطلاع‌رسانی در شب‌های مهمانی انتخابی</p>
              </div>
              <span className={`text-xs font-extrabold shrink-0 ${settings.notifications.weekendPartyReminder ? 'text-[#4CF59F]' : 'text-purple-300/50'}`}>
                {settings.notifications.weekendPartyReminder ? 'فعال' : 'خاموش'}
              </span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold text-purple-100">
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
                className="min-h-[42px] rounded-xl bg-[#12072D] border-2 border-purple-400/45 px-3 text-sm font-extrabold text-[#FFE047] tabular-nums focus:outline-none focus:border-[#FFE047]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-extrabold text-purple-100 block">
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
                      className={`min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                        active
                          ? 'bg-gradient-to-b from-[#FFE047] to-[#EA6800] text-[#361800] border border-[#FFF2A6] shadow-[0_0_10px_rgba(255,224,71,0.4)]'
                          : 'bg-[#12072D]/80 text-purple-200/70 border border-purple-400/30'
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
                className="game-btn game-btn-blue min-h-[42px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>تست کلمه روزانه</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSendTest('party')}
                className="game-btn game-btn-violet min-h-[42px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>تست یادآور شبانه</span>
              </button>
            </div>
          </div>
        </div>

        {notifLog.length > 0 && (
          <div className="pt-3 border-t border-amber-400/20 space-y-2">
            <p className="text-xs font-extrabold text-purple-200/80">
              آخرین اعلان‌های ارسالی ({formatFaNumber(notifLog.length)})
            </p>
            <div className="space-y-1.5">
              {notifLog.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="text-xs px-3 py-2.5 rounded-xl bg-[#12072D]/75 border border-purple-400/25 flex items-center justify-between gap-3"
                >
                  <span className="truncate text-white font-semibold">
                    {item.title} — {item.body}
                  </span>
                  <span className="text-[11px] text-[#FFE047] font-bold shrink-0">
                    {item.deliveredVia === 'system' ? 'سیستمی' : 'درون‌برنامه'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Banner Ads & Android Store Configuration */}
      <section className="stage-panel-blue p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-white inline-flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#FFE047]" />
              <span>مدیریت تبلیغات بنری (تپسل، ادوری، یکتانت، AdMob، بازار)</span>
            </h2>
            <p className="text-xs text-sky-100/80 mt-1">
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
            className={`game-btn min-h-[42px] px-4 rounded-xl text-xs font-extrabold cursor-pointer ${
              settings.ads.bannersEnabled ? 'game-btn-green' : 'game-btn-slate'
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
                className={`min-h-[44px] px-3 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                  active
                    ? 'border-[#FFE047] bg-[#FFE047] text-[#361800] shadow-[0_0_12px_rgba(255,224,71,0.45)]'
                    : 'border-sky-300/30 bg-[#0D1A4F]/70 text-sky-100 hover:border-sky-200/60'
                }`}
              >
                {AD_NETWORK_LABELS[net].name}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-sky-100/80">
          {AD_NETWORK_LABELS[activeNet].desc}
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-sky-100">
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
              className="w-full min-h-[46px] rounded-xl border-2 border-sky-300/35 bg-[#0D1A4F]/85 px-3.5 text-sm font-mono text-white placeholder:text-sky-200/40 focus:outline-none focus:border-[#FFE047]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-sky-100">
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
              className="w-full min-h-[46px] rounded-xl border-2 border-sky-300/35 bg-[#0D1A4F]/85 px-3.5 text-sm font-mono text-white placeholder:text-sky-200/40 focus:outline-none focus:border-[#FFE047]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                ads: {...settings.ads, testMode: !settings.ads.testMode},
              })
            }
            className="game-btn game-btn-slate min-h-[42px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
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
            className="game-btn game-btn-slate min-h-[42px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
          >
            کادر جایگزین بنر: {settings.ads.houseAdFallback ? 'نمایش داده شود' : 'مخفی'}
          </button>
        </div>

        {/* Live Preview of Banner Slot */}
        <div className="pt-2 space-y-2">
          <span className="text-xs font-extrabold text-sky-100/80 block">
            پیش‌نمایش زنده جایگاه بنر:
          </span>
          <AdBannerSlot config={settings.ads} placement="settings_preview" />
        </div>

        {/* Android WebView / Capacitor Bridge Snippet */}
        <div className="rounded-2xl bg-[#090D24] border border-indigo-400/35 text-slate-100 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFE047]">
              <Smartphone className="w-4 h-4" />
              <span>کد پل اتصال به WebView اندروید ({PACKAGE_NAME})</span>
            </span>
            <button
              type="button"
              onClick={() => void handleCopySnippet()}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-[#4CF59F]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'کپی شد' : 'کپی کد'}</span>
            </button>
          </div>
          <pre
            dir="ltr"
            className="text-[11px] leading-relaxed font-mono overflow-x-auto text-sky-100/85 text-left"
          >
            {integrationSnippet}
          </pre>
        </div>
      </section>
    </div>
  );
}
