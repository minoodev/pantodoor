import type {CategoryId, Difficulty, WordEntry, WordLengthTier} from '../types';
import {RAW_WORDS_PART1} from './wordsPart1';
import {RAW_WORDS_PART2} from './wordsPart2';
import {RAW_WORDS_PART3} from './wordsPart3';
import {EXPANDED_WORDS} from './wordsExpanded';

const CUSTOM_WORDS_KEY = 'pantom_dowr_custom_words';
const SEEN_WORDS_KEY = 'pantom_dowr_seen_words';

// Curated Persian semantic expansion blocks for hilarious, 100% natural party-game prompts
const FUN_CHARACTERS = [
  'آشپز', 'نانوا', 'دندانپزشک', 'پزشک جراح', 'خلبان', 'مهماندار', 'فضانورد', 'کارآگاه',
  'قاضی', 'وکیل', 'معلم', 'آرایشگر', 'مکانیک', 'لوله‌کش', 'نجار', 'نقاش', 'عکاس',
  'خبرنگار', 'خواننده', 'نوازنده', 'داور فوتبال', 'مربی بدنسازی', 'آتش‌نشان', 'پستچی',
  'راننده تاکسی', 'غواص', 'کوهنورد', 'کشاورز', 'باغبان', 'ماهیگیر', 'شعبده‌باز', 'دلقک',
  'برنامه‌نویس', 'مدیرعامل', 'حسابدار', 'کتابدار', 'فروشنده', 'قناد', 'گارسون', 'خیاط',
  'کفاش', 'نگهبان', 'پنگوئن', 'زرافه', 'پاندا', 'میمون', 'گربه', 'سگ نگهبان', 'خرس قطبی',
  'شترمرغ', 'فیل', 'شیر', 'روباه', 'خرگوش', 'لاک‌پشت', 'طوطی', 'قورباغه', 'ربات', 'دزد دریایی',
  'شوالیه', 'جادوگر', 'نینجا', 'کاپیتان کشتی', 'راننده کامیون', 'مجری تلویزیون', 'پیرمرد مهربان',
];

const FUN_MOODS = [
  'خواب‌آلو', 'عصبانی', 'خجالتی', 'عاشق', 'عجول', 'ترسیده', 'گیج', 'خوشحال', 'بداخلاق',
  'پرانرژی', 'خسته', 'گرسنه', 'تشنه', 'مغرور', 'شوخ‌طبع', 'حواس‌پرت', 'محتاط', 'هیجان‌زده',
  'غمگین', 'بی‌حوصله', 'لجباز', 'متعجب', 'خنده‌دار', 'عینکی', 'سرمادیده', 'گرمازده', 'عاشق سلفی',
  'دندان‌دردگرفته', 'کم‌حوصله', 'زیادی مودب', 'عاشق چای', 'پرحرف', 'کم‌حرف', 'دوچرخه‌سوار',
  'دیرکرده', 'گمشده', 'بی‌پول', 'خواب‌زده', 'سرحال', 'نگران',
];

const FUN_LOCATIONS = [
  'در آسانسور', 'در مترو', 'در صف نانوایی', 'در فرودگاه', 'در کتابخانه', 'در سینما',
  'در رستوران شلوغ', 'در استخر', 'در باشگاه بدنسازی', 'در کافه', 'در داروخانه', 'در بانک',
  'در مطب دندانپزشکی', 'در آرایشگاه', 'در اتوبوس', 'در پارکینگ', 'در سوپرمارکت', 'در موزه',
  'در ساحل دریا', 'در کویر', 'در جنگل تاریک', 'در قله کوه', 'در تله‌کابین', 'در مهمانی عروسی',
  'در اتاق امتحان', 'در دادگاه', 'در پمپ‌بنزین', 'در کارواش', 'در نمایشگاه', 'در بازار سنتی',
  'در ایستگاه قطار', 'در هواپیما', 'در زیر باران', 'در ترافیک سنگین', 'در شهربازی',
  'در حمام بخار', 'در آشپزخانه کوچک', 'در مزرعه', 'در باغ‌وحش', 'در کنسرت', 'در جشن تولد',
  'روی صحنه تئاتر', 'روی پشت‌بام', 'روی تردمیل', 'روی قایق بادی',
];

const FUN_ACTIONS = [
  'آشپزی', 'دویدن', 'رقصیدن', 'خوابیدن', 'مطالعه کردن', 'تایپ کردن', 'سلفی گرفتن',
  'تلفن حرف زدن', 'آواز خواندن', 'مسواک زدن', 'چای خوردن', 'جارو کشیدن', 'رانندگی',
  'شنا کردن', 'غواصی', 'پانتومیم بازی کردن', 'نقاشی کشیدن', 'عکس گرفتن', 'شطرنج بازی کردن',
  'کشتی گرفتن', 'وزنه‌برداری', 'طناب زدن', 'یوگا کردن', 'پارو زدن', 'کباب درست کردن',
  'لباس اتو کردن', 'پیاز خرد کردن', 'نان گرفتن', 'کیف جمع کردن', 'دندان تمیز کردن',
  'خرید کردن', 'نامه نوشتن', 'امضا گرفتن', 'تست صدا گرفتن', 'قدم زدن',
];

const FUN_ACTION_MODIFIERS = [
  'با چشم بسته', 'با یک دست', 'با عجله شدید', 'با ترس و لرز', 'با صدای آهسته', 'در تاریکی مطلق',
  'در باد شدید', 'با دستکش بوکس', 'روی یخ', 'زیر باران شدید', 'با خنده زیاد', 'در حالت خواب‌آلود',
  'با تمرکز بالا', 'به شکل حرکت آهسته', 'با استرس زیاد', 'روی یک پا', 'با چتر باز', 'بدون صدا',
  'با لباس رسمی', 'با کفش تنگ', 'در حالی که عطسه می‌آید', 'در صف طولانی', 'با دست‌های لرزان',
  'در آسانسور شلوغ', 'زیر نگاه داور', 'مثل فیلم‌های قدیمی', 'با شور و اشتیاق', 'با سوت زدن',
];

const CLASSIC_FOOD_BASES = [
  'کباب کوبیده', 'جوجه‌کباب', 'قورمه‌سبزی', 'قیمه', 'فسنجان', 'دیزی', 'آش رشته', 'کشک بادمجان',
  'پیتزا', 'همبرگر', 'فلافل', 'پاستا', 'لازانیا', 'املت', 'کتلت', 'ته‌چین', 'عدس‌پلو', 'زرشک‌پلو',
  'باقالی‌پلو', 'بستنی سنتی', 'فالوده', 'ساندویچ', 'سوپ جو', 'میرزاقاسمی', 'حلیم', 'شله‌زرد',
  'دلمه', 'کوکوسبزی', 'ماکارونی', 'سالاد شیرازی',
];

const CLASSIC_FOOD_STYLES = [
  'داغ و تازه', 'تند و پرادویه', 'خانگی و خوش‌عطر', 'رستورانی', 'زعفرانی', 'با دوغ خنک',
  'با سبزی خوردن', 'با نان سنگک تازه', 'با ته‌دیگ طلایی', 'با لیمو ترش', 'پرپنیر', 'کم‌نمک',
  'مجلسی', 'نذری', 'آخر شبی', 'صبحانه‌ای', 'با ترشی مخلوط', 'در پیک‌نیک',
];

const ANIMAL_BASES = [
  'شیر', 'ببر', 'پلنگ', 'پاندا', 'فیل', 'زرافه', 'کانگورو', 'میمون', 'گوریل', 'گرگ', 'روباه',
  'آهو', 'گوزن', 'شتر', 'شترمرغ', 'اسب', 'خرگوش', 'سنجاب', 'خفاش', 'دلفین', 'کوسه', 'هشت‌پا',
  'لاک‌پشت', 'تمساح', 'آفتاب‌پرست', 'قورباغه', 'عقاب', 'جغد', 'طوطی', 'فلامینگو', 'طاووس',
  'پنگوئن', 'خروس', 'اردک', 'قو', 'بوقلمون', 'پروانه', 'زنبور عسل', 'عنکبوت', 'حلزون',
  'گربه ملوس', 'سگ خانگی', 'خرس قطبی', 'راکن', 'همستر',
];

const ANIMAL_STATES = [
  'در حال خوابیدن', 'در حال شکار', 'در حال رقصیدن', 'در حال فرار', 'در حال غذا خوردن',
  'در حال آب‌بازی', 'در حال پریدن', 'در حال خمیازه کشیدن', 'در حال بازی با توپ', 'گمشده در شهر',
  'در تابستان گرم', 'در برف سنگین', 'در حال تماشای تلویزیون', 'در کلاس درس', 'در صف غذا',
  'جلوی دوربین عکاسی', 'جلوی آینه', 'عصبانی و گرسنه', 'خواب‌آلود و خسته', 'شاد و پرانرژی',
  'در حال قایم‌موشک', 'در حال راه رفتن روی یخ', 'ترسیده از رعدوبرق',
];

const JOB_BASES = [
  'آشپز', 'نانوا', 'پزشک', 'دندانپزشک', 'پرستار', 'آتش‌نشان', 'خلبان', 'مهماندار', 'فضانورد',
  'کارآگاه', 'قاضی', 'وکیل', 'برنامه‌نویس', 'عکاس', 'خبرنگار', 'خواننده', 'نقاش', 'خیاط',
  'آرایشگر', 'مکانیک', 'لوله‌کش', 'نجار', 'بنا', 'کشاورز', 'ماهیگیر', 'معلم', 'داور', 'مربی',
  'غریق‌نجات', 'پلیس راهنمایی', 'پستچی', 'راننده تاکسی', 'غواص', 'کوهنورد', 'شعبده‌باز',
  'دلقک', 'گارسون', 'قناد', 'باریستا', 'ساعت‌ساز', 'کلیدساز', 'نگهبان', 'باستان‌شناس',
];

const JOB_SCENARIOS = [
  'در روز اول کاری', 'در لحظه حساس', 'با ابزار خراب', 'با مشتری عجول', 'در شیفت شبانه',
  'در هوای بارانی', 'با دست‌های خسته', 'در حال آموزش به تازه‌کار', 'در مسابقه سرعت',
  'بدون اینترنت', 'با ساعت خراب', 'در ترافیک صبحگاهی', 'در حال استراحت کوتاه', 'وقتی برق می‌رود',
  'در حال گرفتن دستمزد', 'با عینک دودی', 'در جشن پایان سال', 'در روز شلوغ تعطیل',
  'با استرس زیاد', 'در حال انجام دو کار همزمان', 'در حال مصاحبه تلویزیونی', 'در لحظه خطای غیرمنتظره',
  'با لبخند اجباری', 'در حال پیدا کردن وسیله گمشده',
];

const SPORT_BASES = [
  'فوتبال', 'والیبال', 'بسکتبال', 'کشتی آزاد', 'وزنه‌برداری', 'تکواندو', 'کاراته', 'بوکس',
  'شمشیربازی', 'تیراندازی', 'شنای پروانه', 'شیرجه', 'ژیمناستیک', 'پینگ‌پنگ', 'بدمینتون',
  'تنیس', 'فوتسال', 'هندبال', 'بولینگ', 'بیلیارد', 'دارت', 'اسکی', 'صخره‌نوردی',
  'دوچرخه‌سواری', 'قایقرانی', 'موج‌سواری', 'دو صد متر', 'طناب‌زنی', 'مچ‌اندازی', 'یوگا',
];

const SPORT_CONTEXTS = [
  'در فینال حساس', 'در وقت اضافه', 'در روز بارانی', 'با تماشاگران پرشور', 'در ثانیه آخر',
  'در تمرین صبحگاهی', 'بدون داور', 'در زمین گل‌آلود', 'با حرکت آهسته', 'در ارتفاع بالا',
  'با پای خسته', 'در گرمای تابستان', 'در سرمای زمستان', 'در مسابقه دوستانه', 'برای گرفتن مدال طلا',
];

const OBJECT_BASES = [
  'چتر', 'ساعت مچی', 'عینک آفتابی', 'جاروبرقی', 'چراغ‌قوه', 'چمدان', 'کوله‌پشتی', 'کتری',
  'قوری', 'سماور', 'ترازو', 'قیچی', 'چکش', 'دوربین عکاسی', 'آینه', 'پنکه', 'اتو', 'سشوار',
  'چادر مسافرتی', 'بادبادک', 'مکعب روبیک', 'تلسکوپ', 'میکروسکوپ', 'دفترچه یادداشت', 'کیف پول',
  'چراغ مطالعه', 'ساعت شنی', 'فلاسک چای', 'کفگیر', 'ملاقه', 'تابه', 'زودپز', 'رنده',
];

const OBJECT_STATES = [
  'گمشده زیر مبل', 'تازه خریداری‌شده', 'بیش‌ازحد سنگین', 'خراب و شکسته', 'قدیمی و عتیقه',
  'براق و تمیز', 'بیش‌ازحد کوچک', 'در سفر شمال', 'هدیه تولد', 'تازه تعمیرشده', 'با باتری خالی',
  'داغ و سوزان', 'یخ‌زده', 'پر از گردوغبار', 'در حراج آخر فصل',
];

const TECH_BASES = [
  'موبایل', 'لپ‌تاپ', 'تبلت', 'ساعت هوشمند', 'هدفون بی‌سیم', 'مودم اینترنت', 'دوربین دیجیتال',
  'کنسول بازی', 'چاپگر', 'صفحه‌کلید', 'موس', 'پاوربانک', 'اسپیکر بلوتوثی', 'ربات جاروبرقی',
  'پهپاد', 'مسیریاب', 'عینک واقعیت مجازی', 'مانیتور', 'هارد اکسترنال', 'وب‌کم',
];

const TECH_STATES = [
  'با یک درصد شارژ', 'روی حالت پرواز', 'در حال آپدیت طولانی', 'بدون آنتن و اینترنت',
  'خیس‌شده در باران', 'پر از اعلان پیام', 'قفل‌شده با رمز فراموش‌شده', 'با صفحه ترک‌خورده',
  'در حال فیلمبرداری', 'متصل به وای‌فای ضعیف', 'با صدای زیاد در جمع ساکت', 'تنظیم‌شده روی زبان عجیب',
  'در حال زنگ خوردن وسط جلسه', 'نیازمند ری‌استارت فوری', 'پشتیبان‌گیری در فضای ابری',
];

let cachedBuiltInWords: WordEntry[] | null = null;

function hashDifficulty(idx: number): Difficulty {
  const m = idx % 10;
  if (m < 4) return 1;
  if (m < 8) return 2;
  return 3;
}

function buildCoreAndExpandedBank(): WordEntry[] {
  if (cachedBuiltInWords) return cachedBuiltInWords;

  const entries: WordEntry[] = [];
  const seenText = new Set<string>();

  const pushUnique = (
    id: string,
    text: string,
    category: CategoryId,
    difficulty: Difficulty,
    forbidden?: string[]
  ) => {
    const norm = text.trim();
    if (!norm || seenText.has(norm)) return;
    seenText.add(norm);
    entries.push({id, text: norm, category, difficulty, forbidden});
  };

  // 1. Hand-curated core dictionary words + expanded family-friendly bank across categories
  const sources = [RAW_WORDS_PART1, RAW_WORDS_PART2, RAW_WORDS_PART3, EXPANDED_WORDS];
  let coreSeq = 1;
  for (const source of sources) {
    for (const [catKey, tuples] of Object.entries(source)) {
      const category = catKey as CategoryId;
      if (!tuples) continue;
      for (const [word, difficulty, forbidden] of tuples) {
        pushUnique(`c_${category}_${coreSeq++}`, word, category, difficulty, forbidden);
      }
    }
  }

  // 2. Combo hilarious character + mood prompts (66 × 40 = 2,640)
  let seq = 1;
  for (let i = 0; i < FUN_CHARACTERS.length; i++) {
    for (let j = 0; j < FUN_MOODS.length; j++) {
      const charName = FUN_CHARACTERS[i];
      const mood = FUN_MOODS[j];
      const diff: Difficulty = hashDifficulty(i + j);
      pushUnique(`cb_m_${seq++}`, `${charName} ${mood}`, 'combo', diff, [
        charName.split(' ')[0],
        mood.split(' ')[0],
      ]);
    }
  }

  // 3. Combo hilarious character + location prompts (66 × 45 = 2,970)
  for (let i = 0; i < FUN_CHARACTERS.length; i++) {
    for (let j = 0; j < FUN_LOCATIONS.length; j++) {
      const charName = FUN_CHARACTERS[i];
      const loc = FUN_LOCATIONS[j];
      const diff: Difficulty = (i + j) % 5 === 0 ? 3 : 2;
      pushUnique(`cb_l_${seq++}`, `${charName} ${loc}`, 'combo', diff, [
        charName.split(' ')[0],
        loc.replace('در ', '').replace('روی ', '').split(' ')[0],
      ]);
    }
  }

  // 4. Verbs + funny modifiers (35 × 28 = 980)
  for (let i = 0; i < FUN_ACTIONS.length; i++) {
    for (let j = 0; j < FUN_ACTION_MODIFIERS.length; j++) {
      const action = FUN_ACTIONS[i];
      const mod = FUN_ACTION_MODIFIERS[j];
      pushUnique(`vb_x_${seq++}`, `${action} ${mod}`, 'verbs', hashDifficulty(i + j + 1), [
        action.split(' ')[0],
      ]);
    }
  }

  // 5. Animals + hilarious states (45 × 23 = 1,035)
  for (let i = 0; i < ANIMAL_BASES.length; i++) {
    for (let j = 0; j < ANIMAL_STATES.length; j++) {
      const animal = ANIMAL_BASES[i];
      const state = ANIMAL_STATES[j];
      pushUnique(`an_x_${seq++}`, `${animal} ${state}`, 'animals', hashDifficulty(i + j), [
        animal.split(' ')[0],
      ]);
    }
  }

  // 6. Jobs + real scenarios (43 × 24 = 1,032)
  for (let i = 0; i < JOB_BASES.length; i++) {
    for (let j = 0; j < JOB_SCENARIOS.length; j++) {
      const job = JOB_BASES[i];
      const sc = JOB_SCENARIOS[j];
      pushUnique(`jb_x_${seq++}`, `${job} ${sc}`, 'jobs', hashDifficulty(i + j + 2), [
        job.split(' ')[0],
      ]);
    }
  }

  // 7. Foods + styles (30 × 18 = 540)
  for (let i = 0; i < CLASSIC_FOOD_BASES.length; i++) {
    for (let j = 0; j < CLASSIC_FOOD_STYLES.length; j++) {
      const food = CLASSIC_FOOD_BASES[i];
      const style = CLASSIC_FOOD_STYLES[j];
      pushUnique(`fd_x_${seq++}`, `${food} ${style}`, 'foods', hashDifficulty(i + j), [
        food.split(' ')[0],
      ]);
    }
  }

  // 8. Sports + match contexts (30 × 15 = 450)
  for (let i = 0; i < SPORT_BASES.length; i++) {
    for (let j = 0; j < SPORT_CONTEXTS.length; j++) {
      const sp = SPORT_BASES[i];
      const ctx = SPORT_CONTEXTS[j];
      pushUnique(`sp_x_${seq++}`, `${sp} ${ctx}`, 'sports', hashDifficulty(i + j + 1), [
        sp.split(' ')[0],
      ]);
    }
  }

  // 9. Objects + relatable states (33 × 15 = 495)
  for (let i = 0; i < OBJECT_BASES.length; i++) {
    for (let j = 0; j < OBJECT_STATES.length; j++) {
      const ob = OBJECT_BASES[i];
      const st = OBJECT_STATES[j];
      pushUnique(`ob_x_${seq++}`, `${ob} ${st}`, 'objects', hashDifficulty(i + j), [
        ob.split(' ')[0],
      ]);
    }
  }

  // 10. Tech + relatable problems (20 × 15 = 300)
  for (let i = 0; i < TECH_BASES.length; i++) {
    for (let j = 0; j < TECH_STATES.length; j++) {
      const tc = TECH_BASES[i];
      const st = TECH_STATES[j];
      pushUnique(`tc_x_${seq++}`, `${tc} ${st}`, 'tech', hashDifficulty(i + j + 1), [
        tc.split(' ')[0],
      ]);
    }
  }

  cachedBuiltInWords = entries;
  return entries;
}

export function loadCustomWords(): WordEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_WORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomWord(
  text: string,
  category: CategoryId,
  difficulty: Difficulty,
  forbidden?: string[]
): WordEntry {
  const existing = loadCustomWords();
  const entry: WordEntry = {
    id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text: text.trim(),
    category,
    difficulty,
    forbidden: forbidden?.filter(Boolean),
    isCustom: true,
  };
  const updated = [entry, ...existing];
  try {
    localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota
  }
  return entry;
}

export function deleteCustomWord(id: string): WordEntry[] {
  const updated = loadCustomWords().filter((w) => w.id !== id);
  try {
    localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function getAllWords(): WordEntry[] {
  const builtIn = buildCoreAndExpandedBank();
  const custom = loadCustomWords();
  return custom.length ? [...custom, ...builtIn] : builtIn;
}

export function getCategoryCounts(): Record<CategoryId, number> {
  const all = getAllWords();
  const counts = {} as Record<CategoryId, number>;
  for (const w of all) {
    counts[w.category] = (counts[w.category] || 0) + 1;
  }
  return counts;
}

export function loadSeenWordIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_WORDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markWordSeen(id: string): void {
  const seen = loadSeenWordIds();
  seen.add(id);
  try {
    localStorage.setItem(SEEN_WORDS_KEY, JSON.stringify(Array.from(seen).slice(-12000)));
  } catch {
    // ignore
  }
}

export function resetSeenWords(): void {
  try {
    localStorage.removeItem(SEEN_WORDS_KEY);
  } catch {
    // ignore
  }
}

export function getDailyWord(): WordEntry {
  const core = buildCoreAndExpandedBank().filter((w) => w.id.startsWith('c_'));
  const today = new Date();
  const seed = today.getFullYear() * 1000 + today.getMonth() * 40 + today.getDate();
  return core[seed % core.length];
}

/**
 * Counts real space-separated Persian word tokens (preserving ZWNJ compound words like «قورمه‌سبزی» as 1 word).
 */
export function countPersianWords(text: string): number {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 0;
  return cleaned.split(' ').filter(Boolean).length;
}

export function matchesWordLengthTier(text: string, tier: WordLengthTier): boolean {
  const n = countPersianWords(text);
  if (tier === 'single') return n === 1;
  if (tier === 'double') return n === 2;
  return n >= 3;
}

export function getCategoryCountsByTier(tier?: WordLengthTier): Record<CategoryId, number> {
  if (!tier) return getCategoryCounts();
  const all = getAllWords();
  const counts = {} as Record<CategoryId, number>;
  for (const w of all) {
    if (matchesWordLengthTier(w.text, tier)) {
      counts[w.category] = (counts[w.category] || 0) + 1;
    }
  }
  return counts;
}

export interface DrawOptions {
  categories: CategoryId[];
  difficulties: Difficulty[];
  wordLengthTier?: WordLengthTier;
  avoidRepeats: boolean;
  excludeIds?: Set<string>;
  preferCoreFirst?: boolean;
}

export function drawRandomWord(opts: DrawOptions): WordEntry {
  const all = getAllWords();
  const catSet = new Set(opts.categories);
  const diffSet = new Set(opts.difficulties);
  const seen = opts.avoidRepeats ? loadSeenWordIds() : new Set<string>();
  const tier = opts.wordLengthTier;

  const baseMatches = (w: WordEntry, allowSeen: boolean, requireTier: boolean, requireCat: boolean) =>
    (!requireCat || catSet.size === 0 || catSet.has(w.category)) &&
    (diffSet.size === 0 || diffSet.has(w.difficulty)) &&
    (!requireTier || !tier || matchesWordLengthTier(w.text, tier)) &&
    !opts.excludeIds?.has(w.id) &&
    (allowSeen || !seen.has(w.id));

  // 1. Strict match: category + difficulty + wordLengthTier + unseen
  let pool = all.filter((w) => baseMatches(w, false, true, true));

  // 2. Fallback: allow seen words within same category + wordLengthTier
  if (pool.length === 0) {
    pool = all.filter((w) => baseMatches(w, true, true, true));
  }

  // 3. Fallback: keep wordLengthTier across all categories if selected categories have none at that tier
  if (pool.length === 0 && tier) {
    pool = all.filter((w) => baseMatches(w, true, true, false));
  }

  // 4. Fallback: relax tier within selected categories
  if (pool.length === 0) {
    pool = all.filter((w) => baseMatches(w, true, false, true));
  }

  if (pool.length === 0) {
    pool = all;
  }

  // Blend classic short curated cards nicely with hilarious expanded scenes
  if (opts.preferCoreFirst !== false && Math.random() < 0.62) {
    const corePool = pool.filter((w) => w.isCustom || w.id.startsWith('c_'));
    if (corePool.length > 0) {
      pool = corePool;
    }
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function drawThreeDifficultyCards(opts: Omit<DrawOptions, 'difficulties'>): WordEntry[] {
  const levels: Difficulty[] = [1, 2, 3];
  const exclude = new Set(opts.excludeIds ?? []);
  return levels.map((diff) => {
    const card = drawRandomWord({...opts, difficulties: [diff], excludeIds: exclude});
    exclude.add(card.id);
    return card;
  });
}

export function formatFaNumber(n: number): string {
  return n.toLocaleString('fa-IR');
}
