"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_LEADERBOARD,
  INITIAL_MARKET_SNEAKERS,
  INITIAL_MYSTERY_BOXES,
  INITIAL_OWNED_SNEAKERS,
  INITIAL_PVP_CHALLENGES,
  INITIAL_SPONSOR_REWARDS,
  INITIAL_TOTAL_BURNED_POOL_PULSE,
  INITIAL_WALK_HISTORY,
  WEEKLY_CASHOUT_POOL_TOMAN,
} from "@/data/gamo";
import {
  calculateCashoutEstimateToman,
  calculateEnergyMax,
  calculateLevelUpCostPulse,
  calculateWalkPulseReward,
  formatPulse,
  formatToman,
  SUBSCRIPTION_PLANS,
} from "@/lib/economy";
import type {
  ActionResult,
  AppTab,
  LeaderboardEntry,
  MysteryBox,
  PvpChallenge,
  Sneaker,
  SponsorReward,
  SubscriptionTier,
  ThemeMode,
  UserProfile,
  WalkPoint,
  WalkRecord,
} from "@/types/gamo";

const STORAGE_KEY = "gamo-state-v4";

function buildReferralCode(seed: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  let code = "";
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[(hash >> (i * 5)) % alphabet.length];
  }
  return `GAMO-${code}`;
}

interface PersistedState {
  theme: ThemeMode;
  activeTab: AppTab;
  user: UserProfile;
  tomanBalance: number;
  pulseBalance: number;
  turingScore: number;
  streakDays: number;
  subscription: SubscriptionTier;
  energyCurrent: number;
  sneakers: Sneaker[];
  activeSneakerId: string;
  mysteryBoxes: MysteryBox[];
  marketSneakers: Sneaker[];
  challenges: PvpChallenge[];
  rewards: SponsorReward[];
  walkHistory: WalkRecord[];
  nfcTagClaimed: boolean;
  totalBurnedPoolPulse: number;
  userBurnedPoolPulse: number;
}

export interface WalkSessionInput {
  distanceKm: number;
  durationSec: number;
  avgSpeedKmh: number;
  energySpent: number;
  points: WalkPoint[];
}

export interface LoginInput {
  phone: string;
  fullName: string;
  username: string;
  city: string;
  referredBy?: string;
}

export interface GamoContextValue {
  hydrated: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  user: UserProfile;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginUser: (input: LoginInput) => ActionResult;
  updateProfile: (
    patch: Partial<
      Pick<UserProfile, "fullName" | "username" | "city" | "avatarDataUrl" | "phone">
    >
  ) => ActionResult;
  logoutUser: () => void;
  tomanBalance: number;
  pulseBalance: number;
  turingScore: number;
  streakDays: number;
  setStreakDays: (days: number) => void;
  subscription: SubscriptionTier;
  upgradeSubscription: (tier: SubscriptionTier) => ActionResult;
  energyCurrent: number;
  energyMax: number;
  sneakers: Sneaker[];
  activeSneakerId: string;
  activeSneaker: Sneaker;
  setActiveSneakerId: (id: string) => void;
  levelUpSneaker: (sneakerId: string) => ActionResult;
  recycleSneaker: (sneakerId: string) => ActionResult;
  mysteryBoxes: MysteryBox[];
  openMysteryBox: (boxId: string) => ActionResult;
  marketSneakers: Sneaker[];
  buyMarketSneaker: (sneakerId: string) => ActionResult;
  challenges: PvpChallenge[];
  joinChallenge: (challengeId: string) => ActionResult;
  rewards: SponsorReward[];
  redeemReward: (rewardId: string) => ActionResult;
  weeklyPoolToman: number;
  totalBurnedPoolPulse: number;
  userBurnedPoolPulse: number;
  burnPulseForCashout: (amount: number) => ActionResult;
  walkHistory: WalkRecord[];
  completeWalkSession: (input: WalkSessionInput) => WalkRecord;
  nfcTagClaimed: boolean;
  claimNfcTag: () => ActionResult;
  leaderboard: LeaderboardEntry[];
}

const DEFAULT_USER: UserProfile = {
  isLoggedIn: false,
  phone: "",
  fullName: "دونده گامو",
  username: "gamo_runner",
  city: "تهران",
  avatarDataUrl: undefined,
  referralCode: "GAMO-418X",
  referredBy: undefined,
  invitedCount: 0,
};

const DEFAULT_STATE: PersistedState = {
  theme: "light",
  activeTab: "walk",
  user: DEFAULT_USER,
  tomanBalance: 1_850_000,
  pulseBalance: 640,
  turingScore: 104,
  streakDays: 14,
  subscription: "plus",
  energyCurrent: 7,
  sneakers: INITIAL_OWNED_SNEAKERS,
  activeSneakerId: INITIAL_OWNED_SNEAKERS[1].id,
  mysteryBoxes: INITIAL_MYSTERY_BOXES,
  marketSneakers: INITIAL_MARKET_SNEAKERS,
  challenges: INITIAL_PVP_CHALLENGES,
  rewards: INITIAL_SPONSOR_REWARDS,
  walkHistory: INITIAL_WALK_HISTORY,
  nfcTagClaimed: false,
  totalBurnedPoolPulse: INITIAL_TOTAL_BURNED_POOL_PULSE,
  userBurnedPoolPulse: 0,
};

const GamoContext = createContext<GamoContextValue | null>(null);

export function GamoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  // Hydrate once from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          user: {
            ...DEFAULT_USER,
            ...(parsed.user ?? {}),
          },
          sneakers:
            Array.isArray(parsed.sneakers) && parsed.sneakers.length > 0
              ? parsed.sneakers
              : prev.sneakers,
        }));
      }
    } catch {
      // Ignore malformed storage and fall back to default state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Sync data-theme attribute on <html>
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", state.theme);
    }
  }, [state.theme]);

  const activeSneaker = useMemo(() => {
    return (
      state.sneakers.find((s) => s.id === state.activeSneakerId) ??
      state.sneakers[0]
    );
  }, [state.sneakers, state.activeSneakerId]);

  const energyMax = useMemo(
    () => calculateEnergyMax(state.subscription, activeSneaker),
    [state.subscription, activeSneaker]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const setActiveTab = useCallback((activeTab: AppTab) => {
    setState((prev) => ({ ...prev, activeTab }));
  }, []);

  const loginUser = useCallback((input: LoginInput): ActionResult => {
    const cleanPhone = input.phone.replace(/\s+/g, "").trim();
    const cleanName = input.fullName.trim() || "دونده گامو";
    const cleanUsername =
      input.username
        .replace(/^@+/, "")
        .replace(/[^a-zA-Z0-9._]/g, "")
        .toLowerCase() || "gamo_runner";
    const cleanCity = input.city.trim() || "تهران";
    const cleanRef = input.referredBy?.trim().toUpperCase() || undefined;

    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        isLoggedIn: true,
        phone: cleanPhone,
        fullName: cleanName,
        username: cleanUsername,
        city: cleanCity,
        referralCode:
          prev.user.referralCode && prev.user.referralCode !== "GAMO-418X"
            ? prev.user.referralCode
            : buildReferralCode(cleanPhone + cleanUsername),
        referredBy: cleanRef ?? prev.user.referredBy,
      },
    }));

    return {
      ok: true,
      message: `خوش آمدی ${cleanName}! حساب کاربری شما فعال شد.`,
    };
  }, []);

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<UserProfile, "fullName" | "username" | "city" | "avatarDataUrl" | "phone">
      >
    ): ActionResult => {
      setState((prev) => {
        const nextUsername =
          patch.username !== undefined
            ? patch.username
                .replace(/^@+/, "")
                .replace(/[^a-zA-Z0-9._]/g, "")
                .toLowerCase() || prev.user.username
            : prev.user.username;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...patch,
            fullName:
              patch.fullName !== undefined
                ? patch.fullName.trim() || prev.user.fullName
                : prev.user.fullName,
            username: nextUsername,
            city:
              patch.city !== undefined
                ? patch.city.trim() || prev.user.city
                : prev.user.city,
          },
        };
      });
      return { ok: true, message: "تغییرات پروفایل ذخیره شد." };
    },
    []
  );

  const logoutUser = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        isLoggedIn: false,
      },
    }));
  }, []);

  const setStreakDays = useCallback((days: number) => {
    setState((prev) => ({
      ...prev,
      streakDays: Math.max(1, Math.min(90, Math.round(days))),
    }));
  }, []);

  const setActiveSneakerId = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.sneakers.some((s) => s.id === id);
      if (!exists) return prev;
      return { ...prev, activeSneakerId: id };
    });
  }, []);

  const upgradeSubscription = useCallback(
    (tier: SubscriptionTier): ActionResult => {
      const plan = SUBSCRIPTION_PLANS[tier];
      if (state.subscription === tier) {
        return { ok: false, message: "این اشتراک هم‌اکنون فعال است." };
      }
      if (plan.priceToman > state.tomanBalance) {
        return {
          ok: false,
          message: `موجودی تومان کافی نیست (${formatToman(plan.priceToman)} نیاز است).`,
        };
      }
      setState((prev) => {
        const currentActive =
          prev.sneakers.find((s) => s.id === prev.activeSneakerId) ??
          prev.sneakers[0];
        const nextMax = calculateEnergyMax(tier, currentActive);
        return {
          ...prev,
          tomanBalance: prev.tomanBalance - plan.priceToman,
          subscription: tier,
          energyCurrent: Math.max(prev.energyCurrent, nextMax),
        };
      });
      return {
        ok: true,
        message: `اشتراک ${plan.name} با موفقیت فعال شد.`,
      };
    },
    [state.subscription, state.tomanBalance]
  );

  const levelUpSneaker = useCallback(
    (sneakerId: string): ActionResult => {
      const target = state.sneakers.find((s) => s.id === sneakerId);
      if (!target) {
        return { ok: false, message: "کفش مورد نظر یافت نشد." };
      }
      if (target.level >= target.maxLevel) {
        return { ok: false, message: "این کفش به حداکثر سطح رسیده است." };
      }
      const cost = calculateLevelUpCostPulse(target.level);
      if (state.pulseBalance < cost) {
        return {
          ok: false,
          message: `موجودی پالس کافی نیست (${formatPulse(cost)} نیاز است).`,
        };
      }
      setState((prev) => ({
        ...prev,
        pulseBalance: prev.pulseBalance - cost,
        sneakers: prev.sneakers.map((s) =>
          s.id === sneakerId
            ? {
                ...s,
                level: s.level + 1,
                stats: {
                  efficiency: s.stats.efficiency + 2,
                  luck: s.stats.luck + 1,
                  charm: s.stats.charm + 1,
                  karma: s.stats.karma + 2,
                },
              }
            : s
        ),
      }));
      return {
        ok: true,
        message: `${target.name} به سطح ${target.level + 1} ارتقا یافت.`,
      };
    },
    [state.sneakers, state.pulseBalance]
  );

  const recycleSneaker = useCallback(
    (sneakerId: string): ActionResult => {
      if (state.sneakers.length <= 1) {
        return {
          ok: false,
          message: "حداقل یک کفش باید در کلکسیون شما باقی بماند.",
        };
      }
      const target = state.sneakers.find((s) => s.id === sneakerId);
      if (!target) {
        return { ok: false, message: "کفش مورد نظر یافت نشد." };
      }
      if (target.isStarter) {
        return {
          ok: false,
          message: "کفش استارتر رایگان قابل بازیافت نیست.",
        };
      }
      setState((prev) => {
        const remaining = prev.sneakers.filter((s) => s.id !== sneakerId);
        const nextActiveId =
          prev.activeSneakerId === sneakerId
            ? remaining[0].id
            : prev.activeSneakerId;
        const nextActive =
          remaining.find((s) => s.id === nextActiveId) ?? remaining[0];
        const nextMax = calculateEnergyMax(prev.subscription, nextActive);
        return {
          ...prev,
          sneakers: remaining,
          activeSneakerId: nextActiveId,
          energyCurrent: Math.min(nextMax + 2, prev.energyCurrent + 2),
          pulseBalance: prev.pulseBalance + 50,
        };
      });
      return {
        ok: true,
        message: `${target.name} بازیافت شد: +2 انرژی اضافه و 50 PULSE دریافت کردید.`,
      };
    },
    [state.sneakers]
  );

  const openMysteryBox = useCallback(
    (boxId: string): ActionResult => {
      const box = state.mysteryBoxes.find((b) => b.id === boxId);
      if (!box) {
        return { ok: false, message: "جعبه یافت نشد." };
      }
      if (!box.unlockReady) {
        return {
          ok: false,
          message: "این جعبه هنوز در حال بازگشایی است.",
        };
      }
      if (state.pulseBalance < box.costPulse) {
        return {
          ok: false,
          message: `موجودی پالس کافی نیست (${formatPulse(box.costPulse)} نیاز است).`,
        };
      }
      const bonusPulse = box.rarity === "rare" ? 120 : box.rarity === "uncommon" ? 60 : 30;
      setState((prev) => ({
        ...prev,
        pulseBalance: prev.pulseBalance - box.costPulse + bonusPulse,
        mysteryBoxes: prev.mysteryBoxes.filter((b) => b.id !== boxId),
      }));
      return {
        ok: true,
        message: `جعبه باز شد: ${formatPulse(bonusPulse)} پاداش دریافت کردید.`,
      };
    },
    [state.mysteryBoxes, state.pulseBalance]
  );

  const buyMarketSneaker = useCallback(
    (sneakerId: string): ActionResult => {
      const item = state.marketSneakers.find((s) => s.id === sneakerId);
      if (!item || !item.priceToman) {
        return { ok: false, message: "کفش در بازارچه یافت نشد." };
      }
      if (state.tomanBalance < item.priceToman) {
        return {
          ok: false,
          message: `موجودی تومان کافی نیست (${formatToman(item.priceToman)} نیاز است).`,
        };
      }
      const boughtSneaker: Sneaker = {
        ...item,
        id: `owned-${item.id}-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        tomanBalance: prev.tomanBalance - (item.priceToman ?? 0),
        sneakers: [...prev.sneakers, boughtSneaker],
        marketSneakers: prev.marketSneakers.filter((s) => s.id !== sneakerId),
        activeSneakerId: boughtSneaker.id,
      }));
      return {
        ok: true,
        message: `${item.name} خریداری و به کلکسیون شما اضافه شد.`,
      };
    },
    [state.marketSneakers, state.tomanBalance]
  );

  const joinChallenge = useCallback(
    (challengeId: string): ActionResult => {
      const chg = state.challenges.find((c) => c.id === challengeId);
      if (!chg) {
        return { ok: false, message: "چالش یافت نشد." };
      }
      if (chg.joined) {
        return { ok: false, message: "قبلاً در این چالش عضو شده‌اید." };
      }
      if (state.tomanBalance < chg.entryToman) {
        return {
          ok: false,
          message: `موجودی تومان کافی نیست (${formatToman(chg.entryToman)} نیاز است).`,
        };
      }
      setState((prev) => ({
        ...prev,
        tomanBalance: prev.tomanBalance - chg.entryToman,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId
            ? {
                ...c,
                joined: true,
                completedDays: 1,
                participants: c.participants + 1,
                activeFinishers: c.activeFinishers + 1,
                totalPoolToman: c.totalPoolToman + chg.entryToman,
              }
            : c
        ),
      }));
      return {
        ok: true,
        message: `با موفقیت در «${chg.title}» ثبت‌نام کردید.`,
      };
    },
    [state.challenges, state.tomanBalance]
  );

  const redeemReward = useCallback(
    (rewardId: string): ActionResult => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!reward) {
        return { ok: false, message: "جایزه یافت نشد." };
      }
      if (reward.remaining <= 0) {
        return { ok: false, message: "موجودی این جایزه به اتمام رسیده است." };
      }
      if (state.pulseBalance < reward.costPulse) {
        return {
          ok: false,
          message: `موجودی پالس کافی نیست (${formatPulse(reward.costPulse)} نیاز است).`,
        };
      }
      setState((prev) => ({
        ...prev,
        pulseBalance: prev.pulseBalance - reward.costPulse,
        rewards: prev.rewards.map((r) =>
          r.id === rewardId ? { ...r, remaining: r.remaining - 1 } : r
        ),
      }));
      return {
        ok: true,
        message: `کد جایزه «${reward.brand}» صادر و ذخیره شد.`,
      };
    },
    [state.rewards, state.pulseBalance]
  );

  const burnPulseForCashout = useCallback(
    (amount: number): ActionResult => {
      const safeAmount = Math.floor(amount);
      if (safeAmount <= 0) {
        return { ok: false, message: "مقدار پالس باید بیشتر از 0 باشد." };
      }
      if (state.pulseBalance < safeAmount) {
        return {
          ok: false,
          message: `موجودی پالس کافی نیست (${formatPulse(safeAmount)} نیاز است).`,
        };
      }
      if (state.turingScore < 81) {
        return {
          ok: false,
          message: "امتیاز تورینگ باید 81 یا بالاتر باشد.",
        };
      }
      const estimatedToman = calculateCashoutEstimateToman(
        safeAmount,
        WEEKLY_CASHOUT_POOL_TOMAN,
        state.totalBurnedPoolPulse
      );
      setState((prev) => ({
        ...prev,
        pulseBalance: prev.pulseBalance - safeAmount,
        tomanBalance: prev.tomanBalance + estimatedToman,
        totalBurnedPoolPulse: prev.totalBurnedPoolPulse + safeAmount,
        userBurnedPoolPulse: prev.userBurnedPoolPulse + safeAmount,
      }));
      return {
        ok: true,
        message: `${formatPulse(safeAmount)} سوزانده شد و ${formatToman(estimatedToman)} به کیف پول اضافه شد.`,
      };
    },
    [state.pulseBalance, state.turingScore, state.totalBurnedPoolPulse]
  );

  const completeWalkSession = useCallback(
    (input: WalkSessionInput): WalkRecord => {
      const currentActive =
        state.sneakers.find((s) => s.id === state.activeSneakerId) ??
        state.sneakers[0];
      const clampedEnergy = Math.min(
        state.energyCurrent,
        Math.max(0, input.energySpent)
      );
      const earnedPulse = calculateWalkPulseReward({
        energySpent: clampedEnergy > 0 ? clampedEnergy : 1,
        sneaker: currentActive,
        avgSpeedKmh: input.avgSpeedKmh,
        streakDays: state.streakDays,
      });

      const record: WalkRecord = {
        id: `walk-${Date.now()}`,
        dateLabel: "هم‌اکنون",
        distanceKm: Number(input.distanceKm.toFixed(2)),
        durationSec: Math.max(1, Math.round(input.durationSec)),
        avgSpeedKmh: Number(input.avgSpeedKmh.toFixed(2)),
        energySpent: clampedEnergy,
        pulseEarned: earnedPulse,
        sneakerName: currentActive.name,
        sneakerRarity: currentActive.rarity,
        points: input.points,
      };

      setState((prev) => ({
        ...prev,
        energyCurrent: Math.max(0, prev.energyCurrent - clampedEnergy),
        pulseBalance: prev.pulseBalance + earnedPulse,
        turingScore: Math.min(120, prev.turingScore + 1),
        walkHistory: [record, ...prev.walkHistory].slice(0, 20),
      }));

      return record;
    },
    [state.sneakers, state.activeSneakerId, state.energyCurrent, state.streakDays]
  );

  const claimNfcTag = useCallback((): ActionResult => {
    const eligible =
      state.subscription === "pro" || activeSneaker.level >= 10;
    if (!eligible) {
      return {
        ok: false,
        message: "نیازمند اشتراک پرو کلاب یا کفش سطح 10 به بالا است.",
      };
    }
    if (state.nfcTagClaimed) {
      return { ok: false, message: "تگ فلزی NFC قبلاً ثبت شده است." };
    }
    setState((prev) => ({
      ...prev,
      nfcTagClaimed: true,
    }));
    return {
      ok: true,
      message: "سفارش تگ فلزی NFC بند کفش با موفقیت ثبت شد.",
    };
  }, [state.subscription, state.nfcTagClaimed, activeSneaker.level]);

  const leaderboard = useMemo(() => {
    const extraKm = state.walkHistory.reduce(
      (acc, w) => (w.id.startsWith("walk-seed-") ? acc : acc + w.distanceKm),
      0
    );
    return INITIAL_LEADERBOARD.map((entry) =>
      entry.isCurrentUser
        ? {
            ...entry,
            name: state.user.fullName || entry.name,
            city: state.user.city || entry.city,
            weeklyKm: Number((entry.weeklyKm + extraKm).toFixed(1)),
            streakDays: state.streakDays,
            turingScore: state.turingScore,
          }
        : entry
    );
  }, [state.walkHistory, state.streakDays, state.turingScore, state.user.fullName, state.user.city]);

  const value = useMemo<GamoContextValue>(
    () => ({
      hydrated,
      theme: state.theme,
      toggleTheme,
      setTheme,
      activeTab: state.activeTab,
      setActiveTab,
      user: state.user,
      isAuthModalOpen,
      setAuthModalOpen,
      loginUser,
      updateProfile,
      logoutUser,
      tomanBalance: state.tomanBalance,
      pulseBalance: state.pulseBalance,
      turingScore: state.turingScore,
      streakDays: state.streakDays,
      setStreakDays,
      subscription: state.subscription,
      upgradeSubscription,
      energyCurrent: Math.min(state.energyCurrent, energyMax),
      energyMax,
      sneakers: state.sneakers,
      activeSneakerId: activeSneaker.id,
      activeSneaker,
      setActiveSneakerId,
      levelUpSneaker,
      recycleSneaker,
      mysteryBoxes: state.mysteryBoxes,
      openMysteryBox,
      marketSneakers: state.marketSneakers,
      buyMarketSneaker,
      challenges: state.challenges,
      joinChallenge,
      rewards: state.rewards,
      redeemReward,
      weeklyPoolToman: WEEKLY_CASHOUT_POOL_TOMAN,
      totalBurnedPoolPulse: state.totalBurnedPoolPulse,
      userBurnedPoolPulse: state.userBurnedPoolPulse,
      burnPulseForCashout,
      walkHistory: state.walkHistory,
      completeWalkSession,
      nfcTagClaimed: state.nfcTagClaimed,
      claimNfcTag,
      leaderboard,
    }),
    [
      hydrated,
      state,
      isAuthModalOpen,
      toggleTheme,
      setTheme,
      setActiveTab,
      loginUser,
      updateProfile,
      logoutUser,
      setStreakDays,
      upgradeSubscription,
      energyMax,
      activeSneaker,
      setActiveSneakerId,
      levelUpSneaker,
      recycleSneaker,
      openMysteryBox,
      buyMarketSneaker,
      joinChallenge,
      redeemReward,
      burnPulseForCashout,
      completeWalkSession,
      claimNfcTag,
      leaderboard,
    ]
  );

  return <GamoContext.Provider value={value}>{children}</GamoContext.Provider>;
}

export function useGamo(): GamoContextValue {
  const ctx = useContext(GamoContext);
  if (!ctx) {
    throw new Error("useGamo must be used inside GamoProvider");
  }
  return ctx;
}
