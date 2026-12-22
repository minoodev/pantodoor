export type CategoryId =
  | 'general'
  | 'objects'
  | 'foods'
  | 'animals'
  | 'jobs'
  | 'places'
  | 'movies'
  | 'celebrities'
  | 'sports'
  | 'proverbs'
  | 'nature'
  | 'tech'
  | 'verbs'
  | 'music'
  | 'fashion'
  | 'vehicles'
  | 'history'
  | 'combo';

export type Difficulty = 1 | 2 | 3;

export type WordLengthTier = 'single' | 'double' | 'multi';

export type GameMode = 'pantomime' | 'dowr' | 'combo';

export type DowrSubMode = 'classic_teams' | 'dowr_plus';

export type TableSkin = 'classic_wood' | 'neon_cyber' | 'royal_fantasy' | 'cozy_cafe';

export type TabRoute = 'home' | 'mode' | 'pantomime' | 'dowr' | 'scores' | 'words' | 'guide' | 'settings';

export interface WordCategoryMeta {
  id: CategoryId;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
  softBgLight: string;
  softBgDark: string;
  preferredMode: 'both' | 'pantomime' | 'dowr';
}

export interface WordEntry {
  id: string;
  text: string;
  category: CategoryId;
  difficulty: Difficulty;
  forbidden?: string[];
  isCustom?: boolean;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  members: string[];
  avatarIds?: number[];
  score: number;
  correctCount: number;
  skipCount: number;
  foulCount: number;
  bombPenaltyCount?: number;
  totalTimeUsedSec: number;
  roundsPlayed: number;
}

export interface RoundLog {
  id: string;
  roundNumber: number;
  teamId: string;
  teamName: string;
  speakerName?: string;
  word: string;
  category: CategoryId;
  difficulty: Difficulty;
  result: 'correct' | 'skip' | 'foul' | 'timeout' | 'bomb_penalty';
  pointsDelta: number;
  timeUsedSec: number;
}

export interface GameConfig {
  mode: GameMode;
  dowrSubMode: DowrSubMode;
  rounds: number;
  turnDurationSec: number;
  selectedCategories: CategoryId[];
  difficulties: Difficulty[];
  wordLengthTier?: WordLengthTier;
  speedRound: boolean;
  foulPenalty: number; // points deducted on foul
  endTimerPenalty?: number; // points deducted from team holding phone when Dowr 2:00 timer hits 0
  correctPoints?: number; // points awarded on correct in Dowr (default 10)
  maxSkipsPerTurn: number; // 0..5 or 99 for unlimited
  threeCardChoice: boolean;
  showForbiddenWords: boolean;
  avoidRepeats: boolean;
  soundEnabled: boolean;
  musicEnabled?: boolean;
  vibrateEnabled: boolean;
  tableSkin?: TableSkin;
}

export interface GameHistoryRecord {
  id: string;
  dateIso: string;
  mode: GameMode;
  dowrSubMode?: DowrSubMode;
  winnerName: string;
  teams: Array<{
    name: string;
    color: string;
    score: number;
    correctCount: number;
    totalTimeUsedSec: number;
  }>;
  totalWordsPlayed: number;
}

export interface NotificationSettings {
  enabled: boolean;
  dailyWordReminder: boolean;
  weekendPartyReminder: boolean;
  reminderTime: string; // HH:mm
  reminderDays: number[]; // 0=Sun..6=Sat (Iran Thu=4, Fri=5)
  lastSentIso?: string;
}

export interface NotificationLogItem {
  id: string;
  title: string;
  body: string;
  timeIso: string;
  deliveredVia: 'system' | 'in-app';
}

export type AdNetworkId = 'tapsell' | 'adivery' | 'yektanet' | 'admob' | 'bazaar';

export interface AdConfig {
  bannersEnabled: boolean;
  activeNetwork: AdNetworkId;
  adUnitIds: Record<AdNetworkId, string>;
  appIds: Record<AdNetworkId, string>;
  testMode: boolean;
  bannerPosition: 'bottom' | 'inline';
  houseAdFallback: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  avoidRepeats: boolean;
  notifications: NotificationSettings;
  ads: AdConfig;
}
