import type {
  FitnessStage,
  Sneaker,
  SneakerRarity,
  SneakerType,
  SubscriptionPlan,
  SubscriptionTier,
} from "@/types/gamo";

const INT_FORMATTER = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Formats an integer or numeric value using strict English digits (0-9).
 */
export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return INT_FORMATTER.format(safe);
}

/**
 * Formats an amount in Iranian Toman with strict English digits.
 * Example: 149,000 تومان
 */
export function formatToman(amount: number): string {
  return `${formatNumber(amount)} تومان`;
}

/**
 * Formats an amount in PULSE with strict English digits.
 * Example: 1,250 PULSE
 */
export function formatPulse(amount: number): string {
  return `${formatNumber(amount)} PULSE`;
}

/**
 * Formats a decimal number using strict English digits (0-9).
 */
export function formatDecimal(value: number, digits = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(safe);
}

/**
 * Formats elapsed seconds as MM:SS with strict English digits.
 */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return `${mm}:${ss}`;
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  free: {
    tier: "free",
    name: "رایگان",
    priceToman: 0,
    dailyEnergy: 2,
    boxSlots: 1,
    marketFeePercent: 6,
    nfcIncluded: false,
    badge: "پایه",
  },
  plus: {
    tier: "plus",
    name: "پلاس",
    priceToman: 149_000,
    dailyEnergy: 6,
    boxSlots: 2,
    marketFeePercent: 4,
    nfcIncluded: false,
    badge: "محبوب",
  },
  pro: {
    tier: "pro",
    name: "پرو کلاب",
    priceToman: 299_000,
    dailyEnergy: 12,
    boxSlots: 4,
    marketFeePercent: 3,
    nfcIncluded: true,
    badge: "VIP + NFC",
  },
};

/**
 * 14-day Fitness Level multiplier:
 * - Days 1-3: soft (100% / 1.0x)
 * - Days 4-13: sore (50% / 0.5x adaptation phase)
 * - Days 14+: strong (150% / 1.5x peak outdoor reward)
 */
export function getFitnessMultiplier(streakDays: number): {
  stage: FitnessStage;
  label: string;
  multiplier: number;
} {
  if (streakDays >= 14) {
    return {
      stage: "strong",
      label: "آماده 150%",
      multiplier: 1.5,
    };
  }
  if (streakDays >= 4) {
    return {
      stage: "sore",
      label: "سازگاری 50%",
      multiplier: 0.5,
    };
  }
  return {
    stage: "soft",
    label: "شروع 100%",
    multiplier: 1.0,
  };
}

/**
 * Calculates PULSE cost required to upgrade a sneaker from `level` to `level + 1`.
 */
export function calculateLevelUpCostPulse(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(18 + safeLevel * 14 + Math.pow(safeLevel, 1.35) * 4);
}

/**
 * Calculates estimated Toman payout when burning `burnPulse` into the Weekly Cashout Pool
 * (funded by 20% of real platform profit).
 */
export function calculateCashoutEstimateToman(
  burnPulse: number,
  weeklyPoolToman: number,
  totalBurnedPoolPulse: number
): number {
  if (burnPulse <= 0 || weeklyPoolToman <= 0) return 0;
  const effectiveDenominator = Math.max(1, totalBurnedPoolPulse + burnPulse);
  const share = burnPulse / effectiveDenominator;
  return Math.floor(weeklyPoolToman * share);
}

/**
 * Computes total daily energy capacity from active subscription + active sneaker bonus.
 */
export function calculateEnergyMax(
  tier: SubscriptionTier,
  activeSneaker?: Sneaker | null
): number {
  const base = SUBSCRIPTION_PLANS[tier].dailyEnergy;
  const bonus = activeSneaker?.bonusEnergy ?? 0;
  return base + bonus;
}

/**
 * Returns the marketplace fee percentage for the user's subscription tier.
 */
export function getMarketFeePercent(tier: SubscriptionTier): number {
  return SUBSCRIPTION_PLANS[tier].marketFeePercent;
}

/**
 * Estimates PULSE earned for an outdoor walk session based on energy spent,
 * sneaker efficiency, optimal speed zone adherence, and 14-day fitness multiplier.
 */
export function calculateWalkPulseReward(params: {
  energySpent: number;
  sneaker: Sneaker;
  avgSpeedKmh: number;
  streakDays: number;
}): number {
  const { energySpent, sneaker, avgSpeedKmh, streakDays } = params;
  if (energySpent <= 0) return 0;
  const inOptimalZone =
    avgSpeedKmh >= sneaker.minSpeedKmh && avgSpeedKmh <= sneaker.maxSpeedKmh;
  const zoneFactor = inOptimalZone ? 1.0 : 0.65;
  const efficiencyFactor = 1 + sneaker.stats.efficiency / 45;
  const fitness = getFitnessMultiplier(streakDays).multiplier;
  const raw = energySpent * 12 * efficiencyFactor * zoneFactor * fitness;
  return Math.max(1, Math.round(raw));
}

export const SNEAKER_TYPE_LABELS: Record<SneakerType, string> = {
  walker: "واکر (پیاده‌روی)",
  jogger: "جاگر (دویدن نرم)",
  runner: "رانر (دویدن سریع)",
  trainer: "ترینر (همه‌کاره)",
};

export const SNEAKER_RARITY_LABELS: Record<SneakerRarity, string> = {
  starter: "استارتر",
  common: "معمولی",
  uncommon: "کمیاب",
  rare: "نایاب",
  epic: "اپیک",
};
