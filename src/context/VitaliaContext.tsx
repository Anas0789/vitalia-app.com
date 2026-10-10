import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  DayLog,
  FoodItem,
  ExerciseItem,
  Recipe,
  PlanDay,
  ActiveScreen,
  MealType,
  UserAccount,
  ReminderSetting,
  DailyMission,
  BillingCycle,
  UserLevelTitle,
  TrainingGoalType,
  AvatarCustomization,
  RedeemedReward,
} from '../types';
import {
  INITIAL_USER_PROFILE,
  INITIAL_DAY_LOG,
  INITIAL_RECIPES,
  INITIAL_PLAN_TODAY,
  INITIAL_PLAN_TOMORROW,
  INITIAL_USER_ACCOUNT,
  INITIAL_REMINDERS,
  INITIAL_DAILY_MISSIONS,
} from '../data/initialData';
import { VITALIA_REWARDS_CATALOG } from '../data/rewardsData';
import {
  calculateBMR,
  calculateBaseTDEE,
  calculateStepCalories,
  calculateRecommendedCalories,
  calculateRecommendedMacros,
} from '../utils/nutritionCalculations';
import { hasProAccess, DemoBillingGateway } from '../utils/subscription';

interface VitaliaContextType {
  // Navigation & modals
  activeScreen: ActiveScreen;
  setActiveScreen: (screen: ActiveScreen) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  isAddFoodModalOpen: boolean;
  setIsAddFoodModalOpen: (open: boolean) => void;
  addFoodModalTab: 'search' | 'text' | 'photo';
  targetMealType: MealType;
  openAddFoodModal: (tab?: 'search' | 'text' | 'photo', mealType?: MealType) => void;
  isAddExerciseModalOpen: boolean;
  setIsAddExerciseModalOpen: (open: boolean) => void;
  isAddWaterModalOpen: boolean;
  setIsAddWaterModalOpen: (open: boolean) => void;

  // Subscription & Paywall
  userAccount: UserAccount;
  isPro: boolean;
  isPaywallOpen: boolean;
  paywallFeatureId: string | null;
  openPaywall: (featureId: string) => void;
  closePaywall: () => void;
  isSubscriptionModalOpen: boolean;
  setIsSubscriptionModalOpen: (open: boolean) => void;
  isProWelcomeOpen: boolean;
  setIsProWelcomeOpen: (open: boolean) => void;
  isManageSubscriptionOpen: boolean;
  setIsManageSubscriptionOpen: (open: boolean) => void;
  upgradeToPro: (cycle: BillingCycle, withTrial: boolean) => Promise<boolean>;
  cancelSubscription: () => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;

  // User & Profile
  userProfile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => void;
  isOnboardingCompleted: boolean;
  completeOnboarding: (data: {
    name: string;
    goal: any;
    fitnessLevel: any;
    trainingDaysPerWeek: number;
    weight: number;
    height: number;
    workoutPreference: any;
    workoutLocation: any;
  }) => void;
  isEditProfileOpen: boolean;
  setIsEditProfileOpen: (open: boolean) => void;
  resetUserData: () => void;

  // Day logs
  dayLog: DayLog;
  addFoodItem: (item: Omit<FoodItem, 'id' | 'timestamp'>) => void;
  removeFoodItem: (id: string) => void;
  addExerciseItem: (exercise: Omit<ExerciseItem, 'id' | 'timestamp'>) => void;
  removeExerciseItem: (id: string) => void;
  updateSteps: (steps: number) => void;
  addWater: (amountMl: number) => void;
  updateWeight: (weight: number) => void;
  logRecipeAsMeal: (recipe: Recipe, mealType: MealType) => void;

  // Plans & Recipes
  planToday: PlanDay;
  planTomorrow: PlanDay;
  setPlanToday: React.Dispatch<React.SetStateAction<PlanDay>>;
  setPlanTomorrow: React.Dispatch<React.SetStateAction<PlanDay>>;
  recipes: Recipe[];

  // Local Reminders & Notifications
  reminders: ReminderSetting[];
  toggleReminder: (id: string) => void;
  activeToastNotification: { title: string; body: string; id: string } | null;
  dismissToastNotification: () => void;
  triggerManualReminderTest: (id: string) => void;

  // Gamification: XP & Missions
  dailyMissions: DailyMission[];
  claimMission: (id: string) => void;
  addXp: (amount: number) => void;

  // Three Independent Gamification Systems
  vitaliaPoints: number; // Sistema C: Moneda para canjear premios físicos
  streak: number; // Sistema B: Racha de constancia
  bestStreak: number;
  awardVitaliaPoints: (amount: number, reason: string, eventId?: string) => boolean;
  updateStreak: (didCompleteGoalOrRest: boolean) => void;
  redeemReward: (rewardId: string, shippingDetails?: any) => { success: boolean; message: string; order?: RedeemedReward };

  // Personal 3D Avatar & Customization
  updateAvatarCustomization: (updates: Partial<AvatarCustomization>) => void;
  isAvatarCustomizerOpen: boolean;
  setIsAvatarCustomizerOpen: (open: boolean) => void;

  // Training Goals
  trainingGoal: TrainingGoalType;
  setTrainingGoal: (goal: TrainingGoalType) => void;

  // Additional Modals (Rewards, Help & Legal)
  isRewardsModalOpen: boolean;
  setIsRewardsModalOpen: (open: boolean) => void;
  isHelpModalOpen: boolean;
  setIsHelpModalOpen: (open: boolean) => void;
  isLegalModalOpen: boolean;
  setIsLegalModalOpen: (open: boolean) => void;
  legalModalTab: 'privacy' | 'terms' | 'support';
  openLegalModal: (tab: 'privacy' | 'terms' | 'support') => void;
  closeLegalModal: () => void;

  // Computed values
  consumedCalories: number;
  consumedProtein: number;
  consumedCarbs: number;
  consumedFat: number;
  exerciseBurnedCalories: number;
  stepsBurnedCalories: number;
  totalActivityBurn: number;
  bmr: number;
  baseTdee: number;
  targetCalories: number;
  remainingCalories: number;
  balanceCalories: number;
  targetMacros: { protein: number; carbs: number; fat: number };

  // Utilities
  resetDemoData: () => void;
}

const VitaliaContext = createContext<VitaliaContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PROFILE: 'vitalia_user_profile_v3',
  ACCOUNT: 'vitalia_user_account_v3',
  DAY_LOG: 'vitalia_day_log_v3',
  PLAN_TODAY: 'vitalia_plan_today_v3',
  PLAN_TOMORROW: 'vitalia_plan_tomorrow_v3',
  REMINDERS: 'vitalia_reminders_v3',
  MISSIONS: 'vitalia_missions_v3',
};

function getLevelAndTitle(xp: number): { level: number; title: UserLevelTitle } {
  if (xp < 250) return { level: 1, title: 'PRINCIPIANTE' };
  if (xp < 750) return { level: 2, title: 'DISCIPLINADO' };
  if (xp < 1500) return { level: 3, title: 'CONSTANTE' };
  if (xp < 3000) return { level: 4, title: 'ATLETA' };
  if (xp < 5000) return { level: 5, title: 'ÉLITE' };
  return { level: 6, title: 'MASTER' };
}

function getInitialScreenFromUrl(): ActiveScreen {
  if (typeof window === 'undefined') return 'hoy';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  if (path === '/privacy' || path === '/privacidad') return 'privacy';
  if (path === '/terms' || path === '/terminos') return 'terms';
  return 'hoy';
}

export const VitaliaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeScreen, setActiveScreenState] = useState<ActiveScreen>(getInitialScreenFromUrl);

  const setActiveScreen = (screen: ActiveScreen) => {
    setActiveScreenState(screen);
    if (typeof window !== 'undefined') {
      if (screen === 'privacy' || screen === 'privacidad') {
        if (window.location.pathname !== '/privacy') {
          window.history.pushState({}, '', '/privacy');
        }
      } else if (screen === 'terms' || screen === 'terminos') {
        if (window.location.pathname !== '/terms') {
          window.history.pushState({}, '', '/terms');
        }
      } else if (
        window.location.pathname === '/privacy' || 
        window.location.pathname === '/terms' || 
        window.location.pathname === '/privacidad' || 
        window.location.pathname === '/terminos'
      ) {
        window.history.pushState({}, '', '/');
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const screen = getInitialScreenFromUrl();
      setActiveScreenState(screen);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isAddFoodModalOpen, setIsAddFoodModalOpen] = useState(false);
  const [addFoodModalTab, setAddFoodModalTab] = useState<'search' | 'text' | 'photo'>('search');
  const [targetMealType, setTargetMealType] = useState<MealType>('comida');
  const [isAddExerciseModalOpen, setIsAddExerciseModalOpen] = useState(false);
  const [isAddWaterModalOpen, setIsAddWaterModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Rewards & Legal Modals
  const [isRewardsModalOpen, setIsRewardsModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAvatarCustomizerOpen, setIsAvatarCustomizerOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms' | 'support'>('privacy');

  // Training Goal state
  const [trainingGoal, setTrainingGoal] = useState<TrainingGoalType>(() => {
    try {
      const saved = localStorage.getItem('vitalia_training_goal_v3');
      return (saved as TrainingGoalType) || 'fuerza';
    } catch {
      return 'fuerza';
    }
  });

  // Paywall & Subscription modals
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [paywallFeatureId, setPaywallFeatureId] = useState<string | null>(null);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isProWelcomeOpen, setIsProWelcomeOpen] = useState(false);
  const [isManageSubscriptionOpen, setIsManageSubscriptionOpen] = useState(false);

  // Notification Toast state
  const [activeToastNotification, setActiveToastNotification] = useState<{
    title: string;
    body: string;
    id: string;
  } | null>(null);

  // User Account state (Freemium / PRO / Gamification)
  const [userAccount, setUserAccount] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNT);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_USER_ACCOUNT,
          ...parsed,
          streak: typeof parsed.streak === 'number' && parsed.streak > 0 ? parsed.streak : 1,
          bestStreak: typeof parsed.bestStreak === 'number' && parsed.bestStreak > 0 ? parsed.bestStreak : 1,
          vitaliaPoints: typeof parsed.vitaliaPoints === 'number' ? parsed.vitaliaPoints : 50,
          levelTitle: parsed.levelTitle || 'PRINCIPIANTE',
          avatarCustomization: {
            ...INITIAL_USER_ACCOUNT.avatarCustomization,
            ...(parsed.avatarCustomization || {}),
          },
          redeemedRewards: parsed.redeemedRewards || [],
          processedEventIds: parsed.processedEventIds || [],
        };
      }
      return INITIAL_USER_ACCOUNT;
    } catch {
      return INITIAL_USER_ACCOUNT;
    }
  });

  // Profile state with localStorage
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.name === 'string' && parsed.name.trim().length > 0 && parsed.onboardingCompleted) {
          return parsed;
        }
      }
      return INITIAL_USER_PROFILE;
    } catch {
      return INITIAL_USER_PROFILE;
    }
  });

  const isOnboardingCompleted = Boolean(
    userProfile.onboardingCompleted && userProfile.name && userProfile.name.trim().length > 0
  );

  // Day log state with localStorage
  const [dayLog, setDayLog] = useState<DayLog>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DAY_LOG);
      return saved ? JSON.parse(saved) : INITIAL_DAY_LOG;
    } catch {
      return INITIAL_DAY_LOG;
    }
  });

  // Plans
  const [planToday, setPlanToday] = useState<PlanDay>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLAN_TODAY);
      return saved ? JSON.parse(saved) : INITIAL_PLAN_TODAY;
    } catch {
      return INITIAL_PLAN_TODAY;
    }
  });

  const [planTomorrow, setPlanTomorrow] = useState<PlanDay>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLAN_TOMORROW);
      return saved ? JSON.parse(saved) : INITIAL_PLAN_TOMORROW;
    } catch {
      return INITIAL_PLAN_TOMORROW;
    }
  });

  // Reminders state
  const [reminders, setReminders] = useState<ReminderSetting[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
    } catch {
      return INITIAL_REMINDERS;
    }
  });

  // Missions state
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MISSIONS);
      return saved ? JSON.parse(saved) : INITIAL_DAILY_MISSIONS;
    } catch {
      return INITIAL_DAILY_MISSIONS;
    }
  });

  const recipes = INITIAL_RECIPES;

  // Centralized PRO Access check
  const isPro = hasProAccess(userAccount);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(userAccount));
    } catch (e) {
      console.warn(e);
    }
  }, [userAccount]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
    } catch (e) {
      console.warn(e);
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DAY_LOG, JSON.stringify(dayLog));
    } catch (e) {
      console.warn(e);
    }
  }, [dayLog]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAN_TODAY, JSON.stringify(planToday));
    } catch (e) {
      console.warn(e);
    }
  }, [planToday]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAN_TOMORROW, JSON.stringify(planTomorrow));
    } catch (e) {
      console.warn(e);
    }
  }, [planTomorrow]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
    } catch (e) {
      console.warn(e);
    }
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MISSIONS, JSON.stringify(dailyMissions));
    } catch (e) {
      console.warn(e);
    }
  }, [dailyMissions]);

  // Periodic Local Notification Checker
  useEffect(() => {
    const checkScheduledReminders = () => {
      const now = new Date();
      const currentHoursMinutes = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

      reminders.forEach((r) => {
        if (r.enabled && r.time === currentHoursMinutes) {
          setActiveToastNotification({
            id: r.id,
            title: r.title,
            body: r.description,
          });

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(r.title, { body: r.description, icon: '/favicon.ico' });
            } catch (err) {
              // Ignore in sandboxed environment
            }
          }
        }
      });
    };

    const interval = setInterval(checkScheduledReminders, 60000);
    return () => clearInterval(interval);
  }, [reminders]);

  // Paywall controllers
  const openPaywall = (featureId: string) => {
    setPaywallFeatureId(featureId);
    setIsPaywallOpen(true);
  };

  const closePaywall = () => {
    setIsPaywallOpen(false);
    setPaywallFeatureId(null);
  };

  // Subscription upgrade flow
  const upgradeToPro = async (cycle: BillingCycle, withTrial: boolean): Promise<boolean> => {
    try {
      const response = await fetch('/api/subscription/demo-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userAccount.id,
          planCycle: cycle,
          withTrial,
        }),
      });

      let subData: any;
      if (response.ok) {
        const json = await response.json();
        subData = json.subscription;
      } else {
        const fallback = await DemoBillingGateway.requestCheckout({
          planCycle: cycle,
          withTrial,
          userId: userAccount.id,
        });
        subData = fallback.subscription;
      }

      if (subData) {
        setUserAccount((prev) => ({
          ...prev,
          ...subData,
        }));
        setIsPaywallOpen(false);
        setIsSubscriptionModalOpen(false);
        setIsProWelcomeOpen(true);
        addXp(150);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error during upgradeToPro:', e);
      return false;
    }
  };

  const cancelSubscription = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/subscription/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userAccount.id,
          currentRenewsAt: userAccount.renewsAt,
        }),
      });

      if (response.ok) {
        setUserAccount((prev) => ({
          ...prev,
          subscriptionStatus: 'PRO_CANCELLED',
        }));
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const restorePurchases = async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/subscription/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userAccount.id, email: userAccount.email }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.subscription) {
          setUserAccount((prev) => ({
            ...prev,
            ...data.subscription,
          }));
          return true;
        }
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Reminder toggles
  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const dismissToastNotification = () => {
    setActiveToastNotification(null);
  };

  const triggerManualReminderTest = (id: string) => {
    const r = reminders.find((rem) => rem.id === id);
    if (r) {
      setActiveToastNotification({
        id: r.id,
        title: r.title,
        body: r.description,
      });
    }
  };

  // XP System (Sistema A: Para subir de nivel)
  const addXp = (amount: number, reason?: string) => {
    setUserAccount((prev) => {
      const newXp = prev.xp + amount;
      const { level, title } = getLevelAndTitle(newXp);
      const leveledUp = level > prev.level;

      if (leveledUp) {
        setTimeout(() => {
          setActiveToastNotification({
            id: `lvl-${Date.now()}`,
            title: `¡Subiste a Nivel ${level}! 🏆`,
            body: `Has alcanzado el rango de ${title}. ¡Sigue entrenando fuerte!`,
          });
        }, 300);
      }

      return {
        ...prev,
        xp: newXp,
        level,
        levelTitle: title,
      };
    });
  };

  // Puntos VITALIA System (Sistema C: Moneda para canjear premios físicos)
  const awardVitaliaPoints = (amount: number, reason: string, eventId?: string): boolean => {
    if (eventId && userAccount.processedEventIds?.includes(eventId)) {
      return false; // Anti-duplicación estricta
    }

    setUserAccount((prev) => {
      const updatedPoints = (prev.vitaliaPoints || 0) + amount;
      const updatedEvents = eventId ? [...(prev.processedEventIds || []), eventId] : (prev.processedEventIds || []);
      return {
        ...prev,
        vitaliaPoints: updatedPoints,
        processedEventIds: updatedEvents,
      };
    });

    setActiveToastNotification({
      id: `pts-${Date.now()}`,
      title: `+${amount} Puntos VITALIA 🪙`,
      body: reason || 'Puntos añadidos a tu saldo para canjear equipamiento oficial.',
    });

    return true;
  };

  // Racha de Constancia System (Sistema B: Hábito ininterrumpido)
  const updateStreak = (didCompleteGoalOrRest: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    if (userAccount.lastActiveDate === today) return; // Ya contabilizado hoy

    setUserAccount((prev) => {
      const currentStreak = prev.streak || 1;
      const newStreak = currentStreak + 1;
      const newBest = Math.max(prev.bestStreak || currentStreak, newStreak);

      // Bonificaciones de Puntos por Hitos de Racha
      let bonusPoints = 0;
      if (newStreak === 7) bonusPoints = 50;
      else if (newStreak === 14) bonusPoints = 75;
      else if (newStreak === 30) bonusPoints = 150;
      else if (newStreak === 60) bonusPoints = 300;
      else if (newStreak === 100) bonusPoints = 500;

      let updatedPoints = prev.vitaliaPoints || 0;
      if (bonusPoints > 0) {
        updatedPoints += bonusPoints;
        setTimeout(() => {
          setActiveToastNotification({
            id: `streak-bonus-${Date.now()}`,
            title: `🔥 ¡Hito de Racha: ${newStreak} Días!`,
            body: `¡Has ganado una bonificación de +${bonusPoints} Puntos VITALIA por tu disciplina!`,
          });
        }, 500);
      }

      return {
        ...prev,
        streak: newStreak,
        bestStreak: newBest,
        lastActiveDate: today,
        vitaliaPoints: updatedPoints,
      };
    });
  };

  // Canjear Recompensas Físicas
  const redeemReward = (rewardId: string, shippingDetails?: any) => {
    const item = VITALIA_REWARDS_CATALOG.find((r) => r.id === rewardId);
    if (!item) {
      return { success: false, message: 'Producto no encontrado en el catálogo de recompensas.' };
    }

    if (item.category === 'puntos') {
      const needed = item.requiredPoints || 0;
      if ((userAccount.vitaliaPoints || 0) < needed) {
        return { success: false, message: `Te faltan ${needed - (userAccount.vitaliaPoints || 0)} Puntos VITALIA para este producto.` };
      }
    } else if (item.category === 'racha') {
      const neededStreak = item.requiredStreakDays || 0;
      if ((userAccount.streak || 0) < neededStreak && (userAccount.bestStreak || 0) < neededStreak) {
        return { success: false, message: `Requiere una racha de ${neededStreak} días. Tu racha actual es de ${userAccount.streak} días.` };
      }
    }

    const pointsSpent = item.requiredPoints || 0;
    const orderId = `ORD-VIT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newOrder: RedeemedReward = {
      orderId,
      rewardId: item.id,
      rewardName: item.title,
      rewardType: 'physical',
      pointsSpent,
      streakRequirement: item.requiredStreakDays,
      date: new Date().toISOString(),
      status: 'PROCESSING',
      shippingDetails: shippingDetails || {
        fullName: userProfile.name || 'Atleta VITALIA',
        address: 'Dirección confirmada',
        city: 'Madrid / España',
        postalCode: '28001',
        size: 'M',
      },
      trackingNumber: `VIT-ES-${Math.floor(100000 + Math.random() * 900000)}`,
    };

    setUserAccount((prev) => ({
      ...prev,
      vitaliaPoints: Math.max(0, (prev.vitaliaPoints || 0) - pointsSpent),
      redeemedRewards: [newOrder, ...(prev.redeemedRewards || [])],
    }));

    setActiveToastNotification({
      id: `redeem-success-${Date.now()}`,
      title: '🎁 ¡Recompensa Canjeada!',
      body: `Pedido de ${item.title} registrado con éxito. Estado: En preparación.`,
    });

    return { success: true, message: '¡Canje realizado con éxito!', order: newOrder };
  };

  // Personal Avatar Customization
  const updateAvatarCustomization = (updates: Partial<AvatarCustomization>) => {
    setUserAccount((prev) => ({
      ...prev,
      avatarCustomization: {
        ...prev.avatarCustomization,
        ...updates,
      },
    }));
  };

  const openLegalModal = (tab: 'privacy' | 'terms' | 'support') => {
    setLegalModalTab(tab);
    setIsLegalModalOpen(true);
  };

  const closeLegalModal = () => {
    setIsLegalModalOpen(false);
  };

  const claimMission = (id: string) => {
    const mission = dailyMissions.find((m) => m.id === id);
    if (mission && !mission.completed) {
      if (mission.isProExclusive && !isPro) {
        openPaywall('ai_coach');
        return;
      }
      setDailyMissions((prev) =>
        prev.map((m) => (m.id === id ? { ...m, completed: true } : m))
      );
      addXp(mission.xpReward || 75);
      awardVitaliaPoints(30, 'Misión diaria completada con éxito', `mission-${id}`);
    }
  };

  // Profile update
  const updateProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const next = { ...prev, ...updates };
      next.customTargetCalories = calculateRecommendedCalories(next);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
      return next;
    });

    if (updates.name) {
      setUserAccount((prev) => {
        const next = { ...prev, name: updates.name!.trim() };
        try {
          localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(next));
        } catch (e) {
          console.warn(e);
        }
        return next;
      });
    }

    if (updates.weight) {
      setDayLog((prev) => {
        const next = { ...prev, weight: updates.weight };
        try {
          localStorage.setItem(STORAGE_KEYS.DAY_LOG, JSON.stringify(next));
        } catch (e) {
          console.warn(e);
        }
        return next;
      });
    }
  };

  const completeOnboarding = (data: {
    name: string;
    goal: any;
    fitnessLevel: any;
    trainingDaysPerWeek: number;
    weight: number;
    height: number;
    workoutPreference: any;
    workoutLocation: any;
  }) => {
    const updated: UserProfile = {
      ...userProfile,
      ...data,
      name: data.name.trim(),
      onboardingCompleted: true,
      waterTargetMl: 2500,
      targetSteps: 10000,
    };
    updated.customTargetCalories = calculateRecommendedCalories(updated);

    setUserProfile(updated);
    const newAccount: UserAccount = {
      ...userAccount,
      name: updated.name,
      xp: 0,
      level: 1,
      achievements: [],
    };
    setUserAccount(newAccount);

    const newDayLog: DayLog = {
      date: new Date().toISOString().split('T')[0],
      foods: [],
      exercises: [],
      steps: 0,
      waterMl: 0,
      weight: updated.weight,
    };
    setDayLog(newDayLog);
    setDailyMissions(INITIAL_DAILY_MISSIONS);

    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(newAccount));
      localStorage.setItem(STORAGE_KEYS.DAY_LOG, JSON.stringify(newDayLog));
      localStorage.setItem(STORAGE_KEYS.MISSIONS, JSON.stringify(INITIAL_DAILY_MISSIONS));
    } catch (e) {
      console.warn(e);
    }

    setActiveScreen('hoy');
  };

  const resetUserData = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn(e);
    }
    setUserProfile(INITIAL_USER_PROFILE);
    setUserAccount(INITIAL_USER_ACCOUNT);
    setDayLog(INITIAL_DAY_LOG);
    setDailyMissions(INITIAL_DAILY_MISSIONS);
    setActiveScreen('hoy');
  };

  // Food actions
  const addFoodItem = (item: Omit<FoodItem, 'id' | 'timestamp'>) => {
    const newItem: FoodItem = {
      ...item,
      id: `food-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };
    setDayLog((prev) => ({
      ...prev,
      foods: [newItem, ...prev.foods],
    }));
    addXp(10);
    awardVitaliaPoints(20, 'Comida registrada en tu diario', `food-${Date.now().toString(36)}`);
  };

  const removeFoodItem = (id: string) => {
    setDayLog((prev) => ({
      ...prev,
      foods: prev.foods.filter((f) => f.id !== id),
    }));
  };

  // Exercise actions
  const addExerciseItem = (exercise: Omit<ExerciseItem, 'id' | 'timestamp'>) => {
    const newEx: ExerciseItem = {
      ...exercise,
      id: `ex-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      userWeightKg: exercise.userWeightKg || userProfile.weight,
    };
    setDayLog((prev) => ({
      ...prev,
      exercises: [newEx, ...prev.exercises],
    }));
    addXp(50);
    awardVitaliaPoints(50, 'Entrenamiento físico completado', `ex-${Date.now().toString(36)}`);
    updateStreak(true);
  };

  const removeExerciseItem = (id: string) => {
    setDayLog((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((e) => e.id !== id),
    }));
  };

  const updateSteps = (steps: number) => {
    setDayLog((prev) => ({ ...prev, steps: Math.max(0, steps) }));
    if (steps >= 5000) {
      const today = new Date().toISOString().split('T')[0];
      const eventKey = `steps-target-${today}`;
      if (!userAccount.processedEventIds?.includes(eventKey)) {
        addXp(30);
        awardVitaliaPoints(20, 'Objetivo de 5.000 pasos completado', eventKey);
      }
    }
  };

  const addWater = (amountMl: number) => {
    setDayLog((prev) => ({ ...prev, waterMl: Math.max(0, prev.waterMl + amountMl) }));
    addXp(5);
  };

  const updateWeight = (weight: number) => {
    setDayLog((prev) => ({ ...prev, weight }));
    setUserProfile((prev) => ({ ...prev, weight }));
    addXp(20);
  };

  const logRecipeAsMeal = (recipe: Recipe, mealType: MealType) => {
    addFoodItem({
      name: recipe.name,
      portion: '1 ración',
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      mealType,
      source: 'manual',
    });
  };

  const openAddFoodModal = (tab: 'search' | 'text' | 'photo' = 'search', mealType: MealType = 'comida') => {
    if (tab === 'photo' && !isPro) {
      openPaywall('ai_photo');
      return;
    }
    setAddFoodModalTab(tab);
    setTargetMealType(mealType);
    setIsAddFoodModalOpen(true);
  };

  const resetDemoData = () => {
    setUserAccount(INITIAL_USER_ACCOUNT);
    setUserProfile(INITIAL_USER_PROFILE);
    setDayLog(INITIAL_DAY_LOG);
    setPlanToday(INITIAL_PLAN_TODAY);
    setPlanTomorrow(INITIAL_PLAN_TOMORROW);
    setReminders(INITIAL_REMINDERS);
    setDailyMissions(INITIAL_DAILY_MISSIONS);
    try {
      localStorage.clear();
    } catch (e) {
      console.warn(e);
    }
  };

  // Computed metrics
  const consumedCalories = dayLog.foods.reduce((acc, item) => acc + item.calories, 0);
  const consumedProtein = Math.round(dayLog.foods.reduce((acc, item) => acc + item.protein, 0));
  const consumedCarbs = Math.round(dayLog.foods.reduce((acc, item) => acc + item.carbs, 0));
  const consumedFat = Math.round(dayLog.foods.reduce((acc, item) => acc + item.fat, 0));

  const exerciseBurnedCalories = dayLog.exercises.reduce((acc, item) => acc + item.caloriesBurned, 0);
  const stepsBurnedCalories = calculateStepCalories(dayLog.steps, userProfile.weight);
  const totalActivityBurn = exerciseBurnedCalories;

  const bmr = calculateBMR(userProfile);
  const baseTdee = calculateBaseTDEE(userProfile);
  const targetCalories = calculateRecommendedCalories(userProfile);
  const targetMacros = calculateRecommendedMacros(targetCalories, userProfile);

  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const balanceCalories = consumedCalories - exerciseBurnedCalories;

  return (
    <VitaliaContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        isAssistantOpen,
        setIsAssistantOpen,
        isAddFoodModalOpen,
        setIsAddFoodModalOpen,
        addFoodModalTab,
        targetMealType,
        openAddFoodModal,
        isAddExerciseModalOpen,
        setIsAddExerciseModalOpen,
        isAddWaterModalOpen,
        setIsAddWaterModalOpen,

        userAccount,
        isPro,
        isPaywallOpen,
        paywallFeatureId,
        openPaywall,
        closePaywall,
        isSubscriptionModalOpen,
        setIsSubscriptionModalOpen,
        isProWelcomeOpen,
        setIsProWelcomeOpen,
        isManageSubscriptionOpen,
        setIsManageSubscriptionOpen,
        upgradeToPro,
        cancelSubscription,
        restorePurchases,

        userProfile,
        updateProfile,
        isOnboardingCompleted,
        completeOnboarding,
        isEditProfileOpen,
        setIsEditProfileOpen,
        resetUserData,
        dayLog,
        addFoodItem,
        removeFoodItem,
        addExerciseItem,
        removeExerciseItem,
        updateSteps,
        addWater,
        updateWeight,
        logRecipeAsMeal,
        planToday,
        planTomorrow,
        setPlanToday,
        setPlanTomorrow,
        recipes,

        reminders,
        toggleReminder,
        activeToastNotification,
        dismissToastNotification,
        triggerManualReminderTest,

        dailyMissions,
        claimMission,
        addXp,

        // Three Gamification Systems & Rewards
        vitaliaPoints: userAccount.vitaliaPoints || 0,
        streak: userAccount.streak || 1,
        bestStreak: userAccount.bestStreak || 1,
        awardVitaliaPoints,
        updateStreak,
        redeemReward,

        // Personal 3D Avatar Customization
        updateAvatarCustomization,
        isAvatarCustomizerOpen,
        setIsAvatarCustomizerOpen,

        // Training Goals
        trainingGoal,
        setTrainingGoal,

        // Additional Modals
        isRewardsModalOpen,
        setIsRewardsModalOpen,
        isHelpModalOpen,
        setIsHelpModalOpen,
        isLegalModalOpen,
        setIsLegalModalOpen,
        legalModalTab,
        openLegalModal,
        closeLegalModal,

        consumedCalories,
        consumedProtein,
        consumedCarbs,
        consumedFat,
        exerciseBurnedCalories,
        stepsBurnedCalories,
        totalActivityBurn,
        bmr,
        baseTdee,
        targetCalories,
        remainingCalories,
        balanceCalories,
        targetMacros,
        resetDemoData,
      }}
    >
      {children}
    </VitaliaContext.Provider>
  );
};

export const useVitalia = () => {
  const context = useContext(VitaliaContext);
  if (!context) {
    throw new Error('useVitalia must be used within a VitaliaProvider');
  }
  return context;
};
