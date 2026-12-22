import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Music,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import {useState} from 'react';
import type {TabRoute} from '../types';
import {JewelFrame} from './JewelFrame';

interface GuideViewProps {
  onNavigate: (tab: TabRoute) => void;
}

const PACKAGE_NAME = 'ir.blpsoft.pantomdoor';

const STORE_LINKS = [
  {
    id: 'google',
    label: 'ثبت نظر در گوگل پلی',
    sub: 'Google Play',
    href: `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`,
  },
  {
    id: 'myket',
    label: 'ثبت نظر در مایکت',
    sub: 'Myket',
    href: `https://myket.ir/app/${PACKAGE_NAME}`,
  },
  {
    id: 'bazaar',
    label: 'ثبت نظر در بازار',
    sub: 'Cafe Bazaar',
    href: `https://cafebazaar.ir/app/${PACKAGE_NAME}`,
  },
];

export function GuideView({onNavigate}: GuideViewProps) {
  const [activeGuideTab, setActiveGuideTab] = useState<'pantomime' | 'dowr'>('pantomime');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-36 space-y-5">
      {/* Header Banner */}
      <JewelFrame tone="gold" innerClassName="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/ui/buttons/nav_ico_guide_gold.png"
            alt="آموزش بازی"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0 pointer-events-none"
            draggable={false}
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#FFE866] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
              آموزش و قوانین بازی
            </h1>
            <p className="text-xs sm:text-sm font-bold text-purple-100/90 mt-0.5">
              راهنمای کامل پانتومیم و بازی دُور (میز گرد زنده)
            </p>
          </div>
        </div>
      </JewelFrame>

      {/* Crystal Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveGuideTab('pantomime')}
          className={`game-btn min-h-[58px] px-3 py-2.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer ${
            activeGuideTab === 'pantomime' ? 'game-btn-gold' : 'game-btn-glass'
          }`}
        >
          <img
            src="/assets/game/badge_pantomime_masks.png"
            alt="پانتومیم"
            className="w-8 h-8 object-contain shrink-0 pointer-events-none"
            draggable={false}
          />
          <span className="font-extrabold text-sm sm:text-base whitespace-nowrap">پانتومیم</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveGuideTab('dowr')}
          className={`game-btn min-h-[58px] px-3 py-2.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer ${
            activeGuideTab === 'dowr' ? 'game-btn-gold' : 'game-btn-glass'
          }`}
        >
          <img
            src="/assets/game/badge_dor_ribbon.png"
            alt="دُور"
            className="w-8 h-8 object-contain shrink-0 pointer-events-none"
            draggable={false}
          />
          <span className="font-extrabold text-sm sm:text-base whitespace-nowrap">بازی دُور</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeGuideTab === 'pantomime' ? (
        <div className="space-y-4">
          <JewelFrame tone="purple" innerClassName="p-5 space-y-4">
            <h2 className="font-display text-2xl text-[#FFE899] inline-flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFE047]" />
              <span>روش اجرای پانتومیم (ادابازی)</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  icon: <Users className="w-5 h-5 text-[#FFE047]" />,
                  title: '۱. تیم‌بندی و انتخاب موضوع',
                  body: '۲ تا ۶ تیم بسازید، موضوعات دلخواه را تیک بزنید و زمان هر نوبت را مشخص کنید.',
                },
                {
                  icon: <Award className="w-5 h-5 text-[#4CF59F]" />,
                  title: '۲. انتخاب کارت و امتیاز (۲ / ۴ / ۶)',
                  body: 'در حالت ۳ کارتی، مجری بین کلمه آسان (۲ امتیاز)، متوسط (۴ امتیاز) یا سخت (۶ امتیاز) انتخاب می‌کند.',
                },
                {
                  icon: <Clock className="w-5 h-5 text-[#67E8F9]" />,
                  title: '۳. اجرا بدون حرف و صدا',
                  body: 'فقط با حرکت دست، صورت و بدن کلمه را برسانید؛ صحبت کردن، لب‌خوانی کلمه یا اشاره به اشیای واقعی خطا محسوب می‌شود.',
                },
                {
                  icon: <AlertTriangle className="w-5 h-5 text-[#FF8FA3]" />,
                  title: '۴. خطا، تعویض و درست',
                  body: 'با حدس درست «صحیح» بزنید، برای رد کردن کلمه از «تعویض» استفاده کنید و در صورت تخلف دکمه «خطا» را بزنید.',
                },
                {
                  icon: <Zap className="w-5 h-5 text-[#C084FC]" />,
                  title: '۵. دور سرعت (پشت‌سرهم)',
                  body: 'با فعال کردن دور سرعت، هر بار که تیم کلمه را حدس بزند بلافاصله کلمه بعدی نمایش داده می‌شود تا زمان تمام شود.',
                },
                {
                  icon: <CheckCircle2 className="w-5 h-5 text-[#FFE047]" />,
                  title: '۶. جدول نهایی و قهرمان',
                  body: 'پس از اتمام دورها، مجموع امتیازها در جدول نهایی کریستالی ثبت و تیم برنده معرفی می‌شود.',
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-2xl bg-[#140736]/80 border border-purple-400/35 p-4 flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    {step.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-purple-100/85 mt-1">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('pantomime')}
              className="game-btn game-btn-green w-full min-h-[50px] rounded-2xl flex items-center justify-center gap-2 font-extrabold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current rotate-180" />
              <span>رفتن به راه‌اندازی پانتومیم</span>
            </button>
          </JewelFrame>
        </div>
      ) : (
        <div className="space-y-4">
          <JewelFrame tone="blue" innerClassName="p-5 space-y-4">
            <h2 className="font-display text-2xl text-[#FFE899] inline-flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-[#67E8F9]" />
              <span>روش اجرای بازی دُور (میز گرد زنده)</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  icon: <Users className="w-5 h-5 text-[#FFE047]" />,
                  title: '۱. چیدمان روبه‌رو دور میز گرد',
                  body: '۲ تا ۵ تیم دونفره بسازید؛ اعضای هر تیم روبه‌روی هم می‌نشینند تا نوبت گوینده و حدس‌زننده روی میز مشخص باشد.',
                },
                {
                  icon: <Music className="w-5 h-5 text-[#4CF59F]" />,
                  title: '۲. تایمر یکسره با آهنگ هیجانی',
                  body: 'زمان کل بازی (مثلاً ۲ دقیقه) یکسره کم می‌شود و متوقف نمی‌شود؛ با نزدیک شدن به پایان، ریتم آهنگ تندتر می‌شود.',
                },
                {
                  icon: <CheckCircle2 className="w-5 h-5 text-[#4CF59F]" />,
                  title: '۳. دکمه «صحیح» و پاس خودکار',
                  body: 'به محض اینکه هم‌تیمی کلمه را گفت، «صحیح» را بزنید و سریع گوشی را به بازیکن بعدی بدهید.',
                },
                {
                  icon: <Zap className="w-5 h-5 text-[#FFE047]" />,
                  title: '۴. امتیازدهی سرعتی و کلمه بعدی',
                  body: 'حدس زیر ۱۰ ثانیه امتیاز کامل (+۱۰) می‌گیرد و هر ۵ ثانیه تأخیر ۲ امتیاز کم می‌شود. زدن «کلمه بعدی» جریمه منفی دارد.',
                },
                {
                  icon: <ShieldAlert className="w-5 h-5 text-[#FF8FA3]" />,
                  title: '۵. کلمات ممنوعه (دُور پلاس)',
                  body: 'اگر کلمات ممنوعه روشن باشد، گوینده حق ندارد از کلمه اصلی یا کلمات ممنوعه برای توضیح استفاده کند.',
                },
                {
                  icon: <AlertTriangle className="w-5 h-5 text-[#FF8FA3]" />,
                  title: '۶. پایان زمان و جریمه تیم',
                  body: 'وقتی تایمر به صفر برسد، گوشی دست هر تیمی که باشد جریمه اتمام زمان (-۲ / -۵ / -۱۰) از آن تیم کم می‌شود!',
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-2xl bg-[#0B1740]/80 border border-sky-400/35 p-4 flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    {step.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-sky-100/85 mt-1">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('dowr')}
              className="game-btn game-btn-blue w-full min-h-[50px] rounded-2xl flex items-center justify-center gap-2 font-extrabold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current rotate-180" />
              <span>رفتن به راه‌اندازی بازی دُور</span>
            </button>
          </JewelFrame>
        </div>
      )}

      {/* Golden Crystal Rate Us Card */}
      <JewelFrame tone="gold" innerClassName="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex items-center gap-1 text-[#FFE047]">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="w-6 h-6 fill-[#FFE047] drop-shadow-[0_2px_6px_rgba(255,224,71,0.55)]" />
            ))}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl text-[#FFE866] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
            امتیاز به ما و ثبت نظر
          </h2>
          <p className="text-xs sm:text-sm font-bold text-amber-50/90 max-w-md leading-relaxed">
            اگر از بازی پانتوم دور لذت بردید، با ثبت ۵ ستاره و نظر ارزشمندتان از ما حمایت کنید تا کلمات و امکانات جدیدتری اضافه کنیم!
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-1">
          {STORE_LINKS.map((store) => (
            <a
              key={store.id}
              href={store.href}
              target="_blank"
              rel="noopener noreferrer"
              className="game-btn game-btn-gold min-h-[56px] px-4 py-3 rounded-2xl flex items-center justify-between gap-2 font-extrabold text-xs sm:text-sm no-underline"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Star className="w-4 h-4 fill-current shrink-0" />
                <span className="truncate">{store.label}</span>
              </span>
              <ExternalLink className="w-4 h-4 shrink-0 opacity-85" />
            </a>
          ))}
        </div>
      </JewelFrame>
    </div>
  );
}
