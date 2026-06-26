export enum GoalType {
  CASUAL = "Casual",
  REGULAR = "Regular",
  SERIOUS = "Serious",
  INTENSE = "Intense"
}

export const GoalMinutesMap = {
  [GoalType.CASUAL]: 5,
  [GoalType.REGULAR]: 10,
  [GoalType.SERIOUS]: 15,
  [GoalType.INTENSE]: 20,
};

export enum LanguageType {
  TAMIL = "Tamil",
  HINDI = "Hindi",
  FRENCH = "French",
  SPANISH = "Spanish",
  JAPANESE = "Japanese",
  ENGLISH = "English"
}

export enum UserLevel {
  BEGINNER = "Beginner",
  INTERMEDIATE = "Intermediate",
  ADVANCED = "Advanced"
}

export interface UserStats {
  streak: number;
  gems: number;
  lives: number;
  xpToday: number;
  totalXp: number;
  lastPracticeDate: string | null;
}

export interface UserProfile {
  name: string;
  goal: GoalType;
  targetLanguage: LanguageType;
  level: UserLevel;
  isGuest: boolean;
  email?: string;
  stats: UserStats;
  completedLessons: string[];
  activeLessonId: string | null;
  itemsPurchased: { [itemId: string]: number };
  offlineMaterialsDownloaded: string[];
  achievements: string[];
  theme: "light" | "dark";
  notificationsEnabled: boolean;
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  description: string;
  xpAward: number;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface Exercise {
  id: string;
  type: "multiple-choice" | "translate" | "fill-blank" | "match-pairs" | "arrange-words" | "listen-type" | "speak-word" | "true-false";
  question: string;
  context?: string;
  options?: string[];
  answer: string;
  scrambledWords?: string[];
  pairs?: MatchPair[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpAward: number;
  targetValue: number;
  currentValue: number;
  completed: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  type: "heart" | "streak-freeze" | "outfit" | "material";
}

export interface LeaderboardUser {
  name: string;
  xp: number;
  avatarColor: string;
  currentLeague: string;
  isCurrentUser?: boolean;
}
