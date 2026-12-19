
export interface Monarch {
  id: number;
  name: string;
  nameFr?: string;
  nameJa?: string;
  nameZh?: string;
  nameEs?: string;
  nameHi?: string;
  nameAr?: string;
  house: string;
  reignStart: number;
  reignEnd: number | null; // Can be null for the current monarch
  context: string;
  contextFr?: string;
  contextJa?: string;
  contextZh?: string;
  contextEs?: string;
  contextHi?: string;
  contextAr?: string;
  title: string;
  titleFr?: string;
  titleJa?: string;
  titleZh?: string;
  titleEs?: string;
  titleHi?: string;
  titleAr?: string;
  imageUrl?: string;
  coatOfArmsUrl?: string;
}

export type GameState = 'start' | 'playing' | 'feedback' | 'end' | 'review';

export type GameMode = 'year' | 'monarch' | 'ruler';
export type Difficulty = 'easy' | 'standard' | 'historian';
export type EraFilter =
  | 'all'
  | 'Merovingian'
  | 'Carolingian'
  | 'Capetian'
  | 'Valois'
  | 'Bourbon'
  | 'Empires & Restoration'
  | 'Republics';
export type Timeframe = 'week' | 'month' | 'all';

export interface Score {
  name: string;
  score: number;
  timeLeft: number;
  mode: GameMode;
  date: string;
}

export interface LastYearGuess {
  type: 'year';
  isCorrect: boolean;
  guessedYear: number;
  correctYear: number;
  timedOut?: boolean;
}

export interface LastMonarchGuess {
  type: 'monarch';
  isCorrect: boolean;
  guessedMonarchId: number;
  correctMonarchId: number;
  timedOut?: boolean;
}

export interface LastRulerGuess {
  type: 'ruler';
  isCorrect: boolean;
  guessedMonarchId: number;
  correctMonarchId: number;
  timedOut?: boolean;
}

export type AnyLastGuess = LastYearGuess | LastMonarchGuess | LastRulerGuess;

export interface RoundRecord {
  roundNumber: number;
  monarch: Monarch;
  guess: AnyLastGuess;
  timeLeft: number;
  correctSuccessor?: Monarch;
  guessedMonarch?: Monarch;
}

export interface RulerProgressStats {
  correct: number;
  attempts: number;
  lastSeen: string;
}

export interface PersonalBest {
  score: number;
  totalRounds: number;
  accuracy: number;
  timeLeft: number;
  difficulty: Difficulty;
  era: EraFilter;
  date: string;
}

export interface PlayerProgress {
  currentStreak: number;
  bestStreak: number;
  gamesPlayed: number;
  totalAnswered: number;
  totalCorrect: number;
  rulerStats: Record<number, RulerProgressStats>;
  personalBests: Record<GameMode, PersonalBest | null>;
  lastDifficulty: Difficulty;
  lastEra: EraFilter;
}

export interface SpouseData {
  name: string;
  nameFr?: string;
  marriageYear?: string | number;
  origin?: string;
  notes?: string;
}

export interface ChildData {
  name: string;
  nameFr?: string;
  birthDeath?: string;
  title?: string;
  becameMonarch?: boolean;
  monarchId?: number; // References Monarch.id if they are in allMonarchs
  notes?: string;
}

export interface SpouseUnion {
  spouse: SpouseData;
  children: ChildData[];
}

export interface CareerStage {
  yearStart: number;
  yearEnd?: number;
  role: string;
  roleFr?: string;
  organization?: string;
  organizationFr?: string;
  type: 'education' | 'military' | 'civil' | 'political';
  description?: string;
  descriptionFr?: string;
}

export interface PresidentCareer {
  monarchId: number;
  educationSummary?: string;
  educationSummaryFr?: string;
  stages: CareerStage[];
}

export interface MonarchGenealogy {
  monarchId?: number;
  monarchName: string;
  house: string;
  parents?: {
    father?: { name: string; monarchId?: number; title?: string };
    mother?: { name: string; title?: string };
  };
  unions: SpouseUnion[];
  otherChildren?: ChildData[];
  bioSummary?: string;
}

export interface TenureLeader {
  name: string;
  nameFr?: string;
  years: string;
  notes?: string;
}

export interface TenureHighlightsData {
  monarchId: number;
  highlights: string[];
  highlightsFr?: string[];
  ukMonarchs: TenureLeader[];
  ukPrimeMinisters: TenureLeader[];
  usPresidents: TenureLeader[];
  prePmNote?: string;
  prePmNoteFr?: string;
  prePresNote?: string;
  prePresNoteFr?: string;
}

