import type {CategoryId, WordCategoryMeta} from '../types';

export const TEAM_COLORS = [
  '#3B5BDB', // Cobalt Indigo
  '#E8590C', // Warm Coral
  '#0CA678', // Crisp Emerald
  '#9C36B5', // Royal Plum
  '#D9480F', // Terracotta
  '#1098AD', // Deep Teal
];

export const DEFAULT_TEAM_NAMES = [
  'تیم سپهر',
  'تیم آفتاب',
  'تیم فیروزه',
  'تیم انار',
  'تیم زاگرس',
];

export const DEFAULT_PLAYER_NAMES = [
  'سارا',
  'امیر',
  'نیما',
  'مهسا',
  'پارسا',
  'زهرا',
  'کیان',
  'هانیه',
  'آرش',
  'نازنین',
];

export const CATEGORIES: WordCategoryMeta[] = [
  {
    id: 'general',
    title: 'عمومی',
    shortTitle: 'عمومی',
    description: 'کلمات روزمره و پرکاربرد برای همه سنین',
    accent: '#3B5BDB',
    softBgLight: '#EEF2FF',
    softBgDark: 'rgba(59, 91, 219, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'objects',
    title: 'اشیاء و ابزارها',
    shortTitle: 'اشیاء',
    description: 'وسایل خانه، آشپزخانه، دفتر و کارگاه',
    accent: '#1098AD',
    softBgLight: '#E3FAFC',
    softBgDark: 'rgba(16, 152, 173, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'foods',
    title: 'غذا و خوراکی',
    shortTitle: 'خوراکی',
    description: 'غذاهای اصیل ایرانی، دسرها، نوشیدنی‌ها و میوه‌ها',
    accent: '#E8590C',
    softBgLight: '#FFF4E6',
    softBgDark: 'rgba(232, 89, 12, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'animals',
    title: 'حیوانات',
    shortTitle: 'حیوانات',
    description: 'پرندگان، آبزیان، حشرات و پستانداران',
    accent: '#0CA678',
    softBgLight: '#E6FCF5',
    softBgDark: 'rgba(12, 166, 120, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'jobs',
    title: 'مشاغل و حرفه‌ها',
    shortTitle: 'مشاغل',
    description: 'حرفه‌های سنتی، مدرن، هنری و پزشکی',
    accent: '#4C6EF5',
    softBgLight: '#EDF2FF',
    softBgDark: 'rgba(76, 110, 245, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'places',
    title: 'اماکن و گردشگری',
    shortTitle: 'اماکن',
    description: 'شهرهای ایران، مکان‌های دیدنی و فضاهای عمومی',
    accent: '#2B8A3E',
    softBgLight: '#EBFBEE',
    softBgDark: 'rgba(43, 138, 62, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'movies',
    title: 'فیلم و سریال',
    shortTitle: 'سینما',
    description: 'سینمای ایران و جهان، سریال‌ها و انیمیشن‌های محبوب',
    accent: '#C2255C',
    softBgLight: '#FFF0F6',
    softBgDark: 'rgba(194, 37, 92, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'celebrities',
    title: 'مشاهیر و چهره‌ها',
    shortTitle: 'مشاهیر',
    description: 'شاعران، دانشمندان، هنرمندان و ورزشکاران نامی',
    accent: '#7048E8',
    softBgLight: '#F3F0FF',
    softBgDark: 'rgba(112, 72, 232, 0.16)',
    preferredMode: 'dowr',
  },
  {
    id: 'sports',
    title: 'ورزش و بازی',
    shortTitle: 'ورزش',
    description: 'رشته‌های ورزشی، حرکات و اصطلاحات مسابقات',
    accent: '#099268',
    softBgLight: '#E6FCF5',
    softBgDark: 'rgba(9, 146, 104, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'proverbs',
    title: 'ضرب‌المثل و اصطلاحات',
    shortTitle: 'ضرب‌المثل',
    description: 'ضرب‌المثل‌های فارسی و کنایه‌های شیرین عامیانه',
    accent: '#D9480F',
    softBgLight: '#FFF4E6',
    softBgDark: 'rgba(217, 72, 15, 0.16)',
    preferredMode: 'pantomime',
  },
  {
    id: 'nature',
    title: 'طبیعت و فضا',
    shortTitle: 'طبیعت',
    description: 'پدیده‌های طبیعی، گیاهان، سیارات و آب‌وهوا',
    accent: '#2F9E44',
    softBgLight: '#EBFBEE',
    softBgDark: 'rgba(47, 158, 68, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'tech',
    title: 'تکنولوژی و دیجیتال',
    shortTitle: 'تکنولوژی',
    description: 'گجت‌ها، اینترنت، برنامه‌ها و دنیای هوشمند',
    accent: '#1971C2',
    softBgLight: '#E7F5FF',
    softBgDark: 'rgba(25, 113, 194, 0.16)',
    preferredMode: 'dowr',
  },
  {
    id: 'verbs',
    title: 'افعال و حرکت‌ها',
    shortTitle: 'حرکت‌ها',
    description: 'اکشن‌های روزمره و خنده‌دار عالی برای اجرا',
    accent: '#5C7CFA',
    softBgLight: '#EDF2FF',
    softBgDark: 'rgba(92, 124, 250, 0.16)',
    preferredMode: 'pantomime',
  },
  {
    id: 'music',
    title: 'موسیقی و هنر',
    shortTitle: 'موسیقی',
    description: 'سازهای ایرانی و جهانی، سبک‌ها و هنرهای تجسمی',
    accent: '#AE3EC9',
    softBgLight: '#F8F0FC',
    softBgDark: 'rgba(174, 62, 201, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'fashion',
    title: 'لباس و مد',
    shortTitle: 'پوشاک',
    description: 'انواع پوشاک، زیورآلات و اکسسوری‌ها',
    accent: '#E64980',
    softBgLight: '#FFF0F6',
    softBgDark: 'rgba(230, 73, 128, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'vehicles',
    title: 'وسایل نقلیه',
    shortTitle: 'نقلیه',
    description: 'خودروها، کشتی‌ها، هواپیماها و ابزار سفر',
    accent: '#364FC7',
    softBgLight: '#EDF2FF',
    softBgDark: 'rgba(54, 79, 199, 0.16)',
    preferredMode: 'both',
  },
  {
    id: 'history',
    title: 'تاریخ و تمدن',
    shortTitle: 'تاریخ',
    description: 'آثار باستانی، دوره‌های تاریخی و نمادهای فرهنگی',
    accent: '#9A6700',
    softBgLight: '#FFF9DB',
    softBgDark: 'rgba(217, 155, 0, 0.16)',
    preferredMode: 'dowr',
  },
  {
    id: 'combo',
    title: 'چالش ترکیبی',
    shortTitle: 'چالش بامزه',
    description: 'هزاران موقعیت خنده‌دار ترکیبی برای مهمانی‌های شلوغ',
    accent: '#F03E3E',
    softBgLight: '#FFF5F5',
    softBgDark: 'rgba(240, 62, 62, 0.16)',
    preferredMode: 'both',
  },
];

export const CATEGORY_MAP: Record<CategoryId, WordCategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, WordCategoryMeta>
);

export const DIFFICULTY_LABELS: Record<1 | 2 | 3, string> = {
  1: 'ساده',
  2: 'متوسط',
  3: 'سخت',
};

export const DIFFICULTY_POINTS: Record<1 | 2 | 3, number> = {
  1: 2,
  2: 4,
  3: 6,
};
