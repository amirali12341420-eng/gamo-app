import type {
  LeaderboardEntry,
  MysteryBox,
  PvpChallenge,
  Sneaker,
  SponsorReward,
  WalkRecord,
} from "@/types/gamo";

export const WEEKLY_CASHOUT_POOL_TOMAN = 18_500_000;
export const INITIAL_TOTAL_BURNED_POOL_PULSE = 42_000;

interface SneakerSeed {
  id: string;
  name: string;
  code: string;
  type: Sneaker["type"];
  rarity: Exclude<Sneaker["rarity"], "starter">;
  accentHex: string;
  secondaryHex: string;
  colorway: string;
}

const RARITY_PROFILE = {
  common: { level: 5, maxLevel: 20, bonusEnergy: 0, baseStat: 18, price: 450_000 },
  uncommon: { level: 10, maxLevel: 25, bonusEnergy: 2, baseStat: 34, price: 1_550_000 },
  rare: { level: 15, maxLevel: 30, bonusEnergy: 4, baseStat: 56, price: 4_100_000 },
  epic: { level: 20, maxLevel: 30, bonusEnergy: 6, baseStat: 80, price: 8_900_000 },
} as const;

const SPEED_BY_TYPE = {
  walker: { min: 1.0, max: 6.0 },
  jogger: { min: 4.0, max: 10.0 },
  runner: { min: 8.0, max: 20.0 },
  trainer: { min: 1.0, max: 20.0 },
} as const;

function buildCollectionSneaker(seed: SneakerSeed, idx: number): Sneaker {
  const p = RARITY_PROFILE[seed.rarity];
  const sp = SPEED_BY_TYPE[seed.type];
  const jitter = idx % 4;
  return {
    id: seed.id,
    name: seed.name,
    code: seed.code,
    type: seed.type,
    rarity: seed.rarity,
    level: p.level + (idx % 3),
    maxLevel: p.maxLevel,
    bonusEnergy: p.bonusEnergy,
    minSpeedKmh: sp.min,
    maxSpeedKmh: sp.max,
    stats: {
      efficiency: p.baseStat + jitter * 2,
      luck: p.baseStat - 3 + jitter,
      charm: p.baseStat - 1 + ((idx + 1) % 4),
      karma: p.baseStat + ((idx + 2) % 4),
    },
    accentHex: seed.accentHex,
    secondaryHex: seed.secondaryHex,
    colorway: seed.colorway,
    priceToman: p.price + (idx % 3) * 120_000,
  };
}

const GAMO_40_SEEDS: SneakerSeed[] = [
  // 1. Walker (10 models — AJ1 / AF1 / Dunk / Air Max 90 inspired)
  { id: "wlk-01", name: "GAMO Ivory 01", code: "GM-WLK-01", type: "walker", rarity: "common", accentHex: "#D6D3CB", secondaryHex: "#2B2E36", colorway: "سفید استخوانی" },
  { id: "wlk-02", name: "GAMO Slate Low", code: "GM-WLK-02", type: "walker", rarity: "common", accentHex: "#64748B", secondaryHex: "#1E293B", colorway: "طوسی سنگی" },
  { id: "wlk-03", name: "GAMO Pine Court", code: "GM-WLK-03", type: "walker", rarity: "common", accentHex: "#0D8A4E", secondaryHex: "#14171D", colorway: "سفید و سبز زمردی" },
  { id: "wlk-04", name: "GAMO Obsidian Sail", code: "GM-WLK-04", type: "walker", rarity: "uncommon", accentHex: "#1E3A5F", secondaryHex: "#111317", colorway: "سرمه‌ای و شیری" },
  { id: "wlk-05", name: "GAMO Mocha Suede", code: "GM-WLK-05", type: "walker", rarity: "uncommon", accentHex: "#7C563E", secondaryHex: "#18181B", colorway: "جیر موکا" },
  { id: "wlk-06", name: "GAMO Heritage 90", code: "GM-WLK-06", type: "walker", rarity: "uncommon", accentHex: "#C94038", secondaryHex: "#374151", colorway: "خاکستری و آجری" },
  { id: "wlk-07", name: "GAMO Champagne Club", code: "GM-WLK-07", type: "walker", rarity: "rare", accentHex: "#9E7332", secondaryHex: "#14161B", colorway: "سفید و طلایی برنزی" },
  { id: "wlk-08", name: "GAMO Shadow Mint", code: "GM-WLK-08", type: "walker", rarity: "rare", accentHex: "#0D8A4E", secondaryHex: "#27272A", colorway: "ذغالی و زمردی" },
  { id: "wlk-09", name: "GAMO Fragment Royal", code: "GM-WLK-09", type: "walker", rarity: "epic", accentHex: "#1D4ED8", secondaryHex: "#0F1117", colorway: "آبی رویال و مشکی" },
  { id: "wlk-10", name: "GAMO Tehran Concrete", code: "GM-WLK-10", type: "walker", rarity: "epic", accentHex: "#9E7332", secondaryHex: "#4B5563", colorway: "بتنی و پلاک طلایی" },

  // 2. Jogger (10 models — Vomero 5 / Pegasus 41 / Invincible / AM97 / AJ3 inspired)
  { id: "jgr-01", name: "GAMO Cloud 41", code: "GM-JGR-01", type: "jogger", rarity: "common", accentHex: "#94A3B8", secondaryHex: "#334155", colorway: "سفید و نقره‌ای" },
  { id: "jgr-02", name: "GAMO Mesh Stone", code: "GM-JGR-02", type: "jogger", rarity: "common", accentHex: "#78716C", secondaryHex: "#292524", colorway: "مش طوسی سنگی" },
  { id: "jgr-03", name: "GAMO Midnight Glide", code: "GM-JGR-03", type: "jogger", rarity: "common", accentHex: "#334155", secondaryHex: "#0F172A", colorway: "مشکی مات و دودی" },
  { id: "jgr-04", name: "GAMO Chrome Pulse", code: "GM-JGR-04", type: "jogger", rarity: "uncommon", accentHex: "#0D8A4E", secondaryHex: "#64748B", colorway: "نقره‌ای و زمردی" },
  { id: "jgr-05", name: "GAMO Sand Drift", code: "GM-JGR-05", type: "jogger", rarity: "uncommon", accentHex: "#B59A73", secondaryHex: "#44403C", colorway: "کرم شنی و بژ" },
  { id: "jgr-06", name: "GAMO Silver Bullet", code: "GM-JGR-06", type: "jogger", rarity: "uncommon", accentHex: "#DC2626", secondaryHex: "#64748B", colorway: "نقره‌ای بازتابنده" },
  { id: "jgr-07", name: "GAMO Cement 03", code: "GM-JGR-07", type: "jogger", rarity: "rare", accentHex: "#52525B", secondaryHex: "#18181B", colorway: "پترن سیمانی" },
  { id: "jgr-08", name: "GAMO Forest Flow", code: "GM-JGR-08", type: "jogger", rarity: "rare", accentHex: "#3F6212", secondaryHex: "#9E7332", colorway: "زیتونی و برنزی" },
  { id: "jgr-09", name: "GAMO Aurora 97", code: "GM-JGR-09", type: "jogger", rarity: "epic", accentHex: "#B8893D", secondaryHex: "#475569", colorway: "صدفی و شامپاینی" },
  { id: "jgr-10", name: "GAMO Phantom Foam", code: "GM-JGR-10", type: "jogger", rarity: "epic", accentHex: "#18181B", secondaryHex: "#0D8A4E", colorway: "مشکی کربنی" },

  // 3. Runner (10 models — Alphafly 4 / Vaporfly / Streakfly / Zoom Fly inspired)
  { id: "rnr-01", name: "GAMO Aero White", code: "GM-RNR-01", type: "runner", rarity: "common", accentHex: "#1F2937", secondaryHex: "#9CA3AF", colorway: "سفید و خطوط مشکی" },
  { id: "rnr-02", name: "GAMO Asphalt Sprint", code: "GM-RNR-02", type: "runner", rarity: "common", accentHex: "#3F3F46", secondaryHex: "#18181B", colorway: "ذغالی سبک" },
  { id: "rnr-03", name: "GAMO Cobalt Dash", code: "GM-RNR-03", type: "runner", rarity: "common", accentHex: "#2563EB", secondaryHex: "#1E3A8A", colorway: "آبی کبالتی" },
  { id: "rnr-04", name: "GAMO Proto Orange", code: "GM-RNR-04", type: "runner", rarity: "uncommon", accentHex: "#EA580C", secondaryHex: "#18181B", colorway: "سفید و نارنجی پروتو" },
  { id: "rnr-05", name: "GAMO Emerald Carbon", code: "GM-RNR-05", type: "runner", rarity: "uncommon", accentHex: "#0D8A4E", secondaryHex: "#111827", colorway: "زمردی و کربن" },
  { id: "rnr-06", name: "GAMO Infrared 06", code: "GM-RNR-06", type: "runner", rarity: "uncommon", accentHex: "#E11D48", secondaryHex: "#111317", colorway: "مشکی و مادون‌قرمز" },
  { id: "rnr-07", name: "GAMO Volt Carbon", code: "GM-RNR-07", type: "runner", rarity: "rare", accentHex: "#4D7C0F", secondaryHex: "#18181B", colorway: "یخی و لیمویی" },
  { id: "rnr-08", name: "GAMO Crimson Velocity", code: "GM-RNR-08", type: "runner", rarity: "rare", accentHex: "#DC2626", secondaryHex: "#111317", colorway: "قرمز مسابقه‌ای" },
  { id: "rnr-09", name: "GAMO Stealth Carbon X", code: "GM-RNR-09", type: "runner", rarity: "epic", accentHex: "#18181B", secondaryHex: "#9E7332", colorway: "کربن مشکی و طلایی" },
  { id: "rnr-10", name: "GAMO Apex Gold", code: "GM-RNR-10", type: "runner", rarity: "epic", accentHex: "#B48332", secondaryHex: "#1F2937", colorway: "مرواریدی و پلیت طلایی" },

  // 4. Trainer (10 models — AJ4 / AJ11 / AJ1 Element / Metcon / ACG inspired)
  { id: "trn-01", name: "GAMO Core Metcon", code: "GM-TRN-01", type: "trainer", rarity: "common", accentHex: "#926B44", secondaryHex: "#1F2937", colorway: "مشکی و زیره صمغی" },
  { id: "trn-02", name: "GAMO Pine 04", code: "GM-TRN-02", type: "trainer", rarity: "common", accentHex: "#0D8A4E", secondaryHex: "#4B5563", colorway: "سفید، جیر و زمردی" },
  { id: "trn-03", name: "GAMO Storm Trail", code: "GM-TRN-03", type: "trainer", rarity: "common", accentHex: "#475569", secondaryHex: "#0F172A", colorway: "طوسی مقاوم" },
  { id: "trn-04", name: "GAMO Bred 04", code: "GM-TRN-04", type: "trainer", rarity: "uncommon", accentHex: "#B91C1C", secondaryHex: "#18181B", colorway: "مشکی نوبوک و قرمز" },
  { id: "trn-05", name: "GAMO Concord 11", code: "GM-TRN-05", type: "trainer", rarity: "uncommon", accentHex: "#1E293B", secondaryHex: "#111317", colorway: "سفید و لاکی مشکی" },
  { id: "trn-06", name: "GAMO Element Obsidian", code: "GM-TRN-06", type: "trainer", rarity: "uncommon", accentHex: "#1E3A8A", secondaryHex: "#0F172A", colorway: "سرمه‌ای ضدآب" },
  { id: "trn-07", name: "GAMO University Ice", code: "GM-TRN-07", type: "trainer", rarity: "rare", accentHex: "#0284C7", secondaryHex: "#1E293B", colorway: "آبی یونیورسیتی و یخی" },
  { id: "trn-08", name: "GAMO Titanium 04", code: "GM-TRN-08", type: "trainer", rarity: "rare", accentHex: "#9E7332", secondaryHex: "#52525B", colorway: "تیتانیومی و قفل طلایی" },
  { id: "trn-09", name: "GAMO Space Jam 11", code: "GM-TRN-09", type: "trainer", rarity: "epic", accentHex: "#3B82F6", secondaryHex: "#090B10", colorway: "لاکی مشکی و کهکشانی" },
  { id: "trn-10", name: "GAMO Crown Founder", code: "GM-TRN-10", type: "trainer", rarity: "epic", accentHex: "#B48332", secondaryHex: "#111317", colorway: "مشکی مات و طلایی 24 عیار" },
];

export const INITIAL_OWNED_SNEAKERS: Sneaker[] = [
  {
    id: "snk-starter-01",
    name: "GAMO Pine Court",
    code: "GM-WLK-03",
    type: "walker",
    rarity: "starter",
    level: 3,
    maxLevel: 20,
    bonusEnergy: 0,
    minSpeedKmh: 1.0,
    maxSpeedKmh: 6.0,
    stats: { efficiency: 12, luck: 8, charm: 10, karma: 11 },
    accentHex: "#0D8A4E",
    secondaryHex: "#14171D",
    colorway: "سفید و سبز زمردی",
    isStarter: true,
  },
  buildCollectionSneaker(GAMO_40_SEEDS[13], 13), // GAMO Chrome Pulse (Jogger)
  buildCollectionSneaker(GAMO_40_SEEDS[27], 27), // GAMO Crimson Velocity (Runner)
  buildCollectionSneaker(GAMO_40_SEEDS[39], 39), // GAMO Crown Founder (Trainer)
];

export const INITIAL_MARKET_SNEAKERS: Sneaker[] = GAMO_40_SEEDS.map(buildCollectionSneaker);

export const INITIAL_MYSTERY_BOXES: MysteryBox[] = [
  {
    id: "box-01",
    rarity: "common",
    unlockReady: true,
    costPulse: 25,
  },
  {
    id: "box-02",
    rarity: "uncommon",
    unlockReady: true,
    costPulse: 60,
  },
  {
    id: "box-03",
    rarity: "rare",
    unlockReady: false,
    costPulse: 140,
  },
];

export const INITIAL_PVP_CHALLENGES: PvpChallenge[] = [
  {
    id: "chg-7d-light",
    title: "چالش 7 روزه صبحگاهی",
    subtitle: "حداقل 4,000 گام روزانه",
    durationDays: 7,
    dailyTargetSteps: 4_000,
    entryToman: 50_000,
    totalPoolToman: 6_400_000,
    participants: 128,
    activeFinishers: 94,
    platformFeePercent: 8,
    joined: false,
    completedDays: 0,
  },
  {
    id: "chg-7d-pro",
    title: "لیگ تعهد تهران",
    subtitle: "حداقل 7,500 گام روزانه بدون وقفه",
    durationDays: 7,
    dailyTargetSteps: 7_500,
    entryToman: 150_000,
    totalPoolToman: 14_250_000,
    participants: 95,
    activeFinishers: 61,
    platformFeePercent: 8,
    joined: true,
    completedDays: 4,
  },
  {
    id: "chg-14d-endurance",
    title: "میدان استقامت 14 روزه",
    subtitle: "همگام با چرخه 150% آمادگی بدنی",
    durationDays: 14,
    dailyTargetSteps: 9_000,
    entryToman: 250_000,
    totalPoolToman: 21_500_000,
    participants: 86,
    activeFinishers: 48,
    platformFeePercent: 8,
    joined: false,
    completedDays: 0,
  },
  {
    id: "chg-30d-club",
    title: "چالش VIP کلاب 30 روزه",
    subtitle: "حداقل 10,000 گام روزانه + امتیاز تورینگ سبز",
    durationDays: 30,
    dailyTargetSteps: 10_000,
    entryToman: 500_000,
    totalPoolToman: 37_000_000,
    participants: 74,
    activeFinishers: 39,
    platformFeePercent: 8,
    joined: false,
    completedDays: 0,
  },
];

export const INITIAL_SPONSOR_REWARDS: SponsorReward[] = [
  {
    id: "rew-irancell-10gb",
    brand: "ایرانسل",
    title: "بسته اینترنت 10 گیگابایت یک‌ماهه",
    category: "اینترنت همراه",
    costPulse: 180,
    badge: "تحویل آنی",
    remaining: 42,
  },
  {
    id: "rew-mci-20gb",
    brand: "همراه اول",
    title: "بسته اینترنت 20 گیگابایت توربو",
    category: "اینترنت همراه",
    costPulse: 320,
    badge: "پرفروش",
    remaining: 27,
  },
  {
    id: "rew-lamiz-coffee",
    brand: "کافه لمیز",
    title: "کد تخفیف 100% اسپرسو و نوشیدنی سرد",
    category: "کافه و ریکاوری",
    costPulse: 110,
    badge: "کلاب گامو",
    remaining: 65,
  },
  {
    id: "rew-gym-pass",
    brand: "باشگاه اکسیژن",
    title: "کارت 3 جلسه تمرین و ریکاوری سونا",
    category: "باشگاه ورزشی",
    costPulse: 540,
    badge: "ظرفیت محدود",
    remaining: 11,
  },
  {
    id: "rew-digi-sport",
    brand: "دیجی‌استایل اسپرت",
    title: "بن خرید 500,000 تومانی پوشاک رانینگ",
    category: "پوشاک ورزشی",
    costPulse: 850,
    badge: "اسپانسری",
    remaining: 9,
  },
  {
    id: "rew-snapp-trip",
    brand: "اسنپ",
    title: "3 کد تخفیف سفر مسیر پارک و کوهستان",
    category: "حمل‌ونقل",
    costPulse: 150,
    badge: "روزانه",
    remaining: 53,
  },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: "lb-1",
    rank: 1,
    name: "کیانوش فرهادی",
    city: "تهران",
    weeklyKm: 64.8,
    streakDays: 29,
    turingScore: 118,
  },
  {
    id: "lb-2",
    rank: 2,
    name: "سارا محمدی",
    city: "شیراز",
    weeklyKm: 58.2,
    streakDays: 21,
    turingScore: 115,
  },
  {
    id: "lb-3",
    rank: 3,
    name: "امیرحسین رضایی",
    city: "اصفهان",
    weeklyKm: 52.6,
    streakDays: 18,
    turingScore: 112,
  },
  {
    id: "lb-4",
    rank: 4,
    name: "نیلوفر کاظمی",
    city: "مشهد",
    weeklyKm: 47.1,
    streakDays: 16,
    turingScore: 109,
  },
  {
    id: "lb-5",
    rank: 5,
    name: "شما (عضو گامو)",
    city: "تهران",
    weeklyKm: 41.4,
    streakDays: 14,
    turingScore: 104,
    isCurrentUser: true,
  },
  {
    id: "lb-6",
    rank: 6,
    name: "پویا شریفی",
    city: "تبریز",
    weeklyKm: 36.9,
    streakDays: 11,
    turingScore: 101,
  },
  {
    id: "lb-7",
    rank: 7,
    name: "مریم صادقی",
    city: "رشت",
    weeklyKm: 31.5,
    streakDays: 9,
    turingScore: 98,
  },
  {
    id: "lb-8",
    rank: 8,
    name: "آرش بهرامی",
    city: "کرج",
    weeklyKm: 28.0,
    streakDays: 7,
    turingScore: 95,
  },
];

export const INITIAL_WALK_HISTORY: WalkRecord[] = [
  {
    id: "walk-seed-01",
    dateLabel: "امروز • 07:15",
    distanceKm: 3.42,
    durationSec: 1980,
    avgSpeedKmh: 6.22,
    energySpent: 2,
    pulseEarned: 48,
    sneakerName: "تهران جاگر X1",
    sneakerRarity: "common",
    points: [
      { x: 10, y: 80 },
      { x: 25, y: 65 },
      { x: 42, y: 55 },
      { x: 58, y: 38 },
      { x: 75, y: 42 },
      { x: 90, y: 20 },
    ],
  },
];
