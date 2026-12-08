export type ThemeMode = "dark" | "light";

export type AppTab = "walk" | "sneakers" | "challenges" | "market" | "club";

export type SubscriptionTier = "free" | "plus" | "pro";

export type SneakerType = "walker" | "jogger" | "runner" | "trainer";

export type SneakerRarity =
  | "starter"
  | "common"
  | "uncommon"
  | "rare"
  | "epic";

export type FitnessStage = "soft" | "sore" | "strong";

export interface UserProfile {
  isLoggedIn: boolean;
  phone: string;
  fullName: string;
  username: string;
  city: string;
  avatarDataUrl?: string;
  referralCode: string;
  referredBy?: string;
  invitedCount: number;
}

export interface SneakerStats {
  efficiency: number;
  luck: number;
  charm: number;
  karma: number;
}

export interface Sneaker {
  id: string;
  name: string;
  code: string;
  type: SneakerType;
  rarity: SneakerRarity;
  level: number;
  maxLevel: number;
  bonusEnergy: number;
  minSpeedKmh: number;
  maxSpeedKmh: number;
  stats: SneakerStats;
  accentHex: string;
  secondaryHex?: string;
  colorway?: string;
  imageUrl?: string;
  isStarter?: boolean;
  priceToman?: number;
}

export interface MysteryBox {
  id: string;
  rarity: SneakerRarity;
  unlockReady: boolean;
  costPulse: number;
}

export interface PvpChallenge {
  id: string;
  title: string;
  subtitle: string;
  durationDays: number;
  dailyTargetSteps: number;
  entryToman: number;
  totalPoolToman: number;
  participants: number;
  activeFinishers: number;
  platformFeePercent: number;
  joined: boolean;
  completedDays: number;
}

export interface SponsorReward {
  id: string;
  brand: string;
  title: string;
  category: string;
  costPulse: number;
  badge: string;
  remaining: number;
}

export interface WalkPoint {
  x: number;
  y: number;
  lat?: number;
  lng?: number;
}

export interface WalkRecord {
  id: string;
  dateLabel: string;
  distanceKm: number;
  durationSec: number;
  avgSpeedKmh: number;
  energySpent: number;
  pulseEarned: number;
  sneakerName: string;
  sneakerRarity: SneakerRarity;
  points: WalkPoint[];
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  city: string;
  weeklyKm: number;
  streakDays: number;
  turingScore: number;
  isCurrentUser?: boolean;
}

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  priceToman: number;
  dailyEnergy: number;
  boxSlots: number;
  marketFeePercent: number;
  nfcIncluded: boolean;
  badge: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}
