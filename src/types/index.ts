export type Gender = 'male' | 'female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';

export type Goal = 'gain_muscle' | 'lose_fat' | 'fitness' | 'maintain';

export type UserFitnessLevel = 'Principiante' | 'Intermedio' | 'Avanzado';

export type WorkoutPreference = 'fuerza' | 'cardio' | 'mixto';

export type WorkoutLocation = 'gym' | 'casa' | 'ambos';

export type MealType = 'desayuno' | 'comida' | 'cena' | 'snacks';

export type ExerciseCategory = 
  | 'caminar'
  | 'correr'
  | 'ciclismo'
  | 'pesas'
  | 'natacion'
  | 'futbol'
  | 'yoga'
  | 'otro';

export type ExerciseIntensity = 'baja' | 'moderada' | 'alta' | 'maxima';

export type CoachGender = 'male' | 'female';

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  preferredCoach?: CoachGender;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  goal: Goal;
  customTargetCalories?: number;
  waterTargetMl: number;
  targetSteps: number;
  fitnessLevel: UserFitnessLevel;
  trainingDaysPerWeek: number; // 1-7
  workoutPreference: WorkoutPreference;
  workoutLocation: WorkoutLocation;
  onboardingCompleted: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: MealType;
  timestamp: string;
  source?: 'manual' | 'search' | 'ai_text' | 'ai_photo';
}

export interface ExerciseItem {
  id: string;
  category: ExerciseCategory;
  title: string;
  durationMinutes: number;
  intensity: ExerciseIntensity;
  caloriesBurned: number;
  timestamp: string;
  userWeightKg?: number;
  notes?: string;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  foods: FoodItem[];
  exercises: ExerciseItem[];
  steps: number;
  waterMl: number;
  weight?: number;
}

export interface Recipe {
  id: string;
  name: string;
  category: 'desayuno' | 'comida' | 'cena' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTimeMin: number;
  difficulty: 'Fácil' | 'Media' | 'Avanzada';
  tags: string[];
  imageUrl: string;
  description: string;
  ingredients: string[];
  instructions: string[];
}

export interface PlanMealItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  description: string;
}

export interface PlanDay {
  dayTitle: string;
  focus: string;
  meals: {
    breakfast: PlanMealItem;
    lunch: PlanMealItem;
    dinner: PlanMealItem;
    snacks: PlanMealItem;
  };
  workout: {
    title: string;
    durationMin: number;
    estimatedBurn: number;
    intensity: string;
    exercises: string[];
    advice: string;
  };
  activity: {
    targetSteps: number;
    recommendation: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type ActiveScreen = 
  | 'hoy' 
  | 'comida' 
  | 'ejercicio' 
  | 'plan' 
  | 'perfil' 
  | 'estadisticas' 
  | 'recetas' 
  | 'entrenador' 
  | 'tu_entrenador'
  | 'biblioteca'
  | 'recompensas'
  | 'privacy'
  | 'terms'
  | 'privacidad'
  | 'terminos';

export type MuscleGroup = 
  | 'pecho' 
  | 'espalda' 
  | 'hombros' 
  | 'biceps' 
  | 'triceps' 
  | 'cuadriceps' 
  | 'femorales' 
  | 'gluteos' 
  | 'gemelos' 
  | 'core' 
  | 'cardio';

export type ExerciseDifficulty = 'Principiante' | 'Intermedio' | 'Avanzado';

export interface ExerciseDefinition {
  id: string;
  name: string;
  slug: string;
  category: MuscleGroup;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string;
  difficulty: ExerciseDifficulty;
  recommendedSets: number;
  recommendedReps: number;
  recommendedRestSec: number;
  description: string;
  techniqueTips: string[];
  commonMistakes: string[];
  substitutes?: string[];
  animationType: 'squat' | 'bench_press' | 'deadlift' | 'biceps_curl' | 'triceps_pushdown' | 'pullup' | 'overhead_press' | 'lateral_raise' | 'leg_press' | 'plank' | 'running' | 'generic';
}

export interface WorkoutSetLog {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  isPr?: boolean;
}

export interface ActiveWorkoutExercise {
  exerciseId: string;
  exercise: ExerciseDefinition;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  sets: WorkoutSetLog[];
  completed: boolean;
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  targetMuscle: string;
  estimatedMinutes: number;
  xpReward: number;
  exercises: ActiveWorkoutExercise[];
  completedAt?: string;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  previousWeight: number;
  previousReps: number;
  weightKg: number;
  reps: number;
  date: string;
}

export interface ExerciseHistoryEntry {
  date: string;
  weekLabel: string;
  weightKg: number;
  reps: number;
  volumeKg: number;
}

export interface TrainingProfile {
  goal: 'lose_fat' | 'gain_muscle' | 'gain_strength' | 'endurance' | 'stay_active' | 'fitness';
  preference: 'strength' | 'hypertrophy' | 'cardio' | 'mixed';
  daysAvailable: number; // 1-7
  durationMinutes: 20 | 30 | 45 | 60 | 90;
  location: 'gym' | 'home' | 'outdoor' | 'mixed';
  equipment: string[];
  favoriteExercises: string[];
  excludedExercises: string[];
}

export interface NutritionProProfile {
  favoriteFoods: string[];
  dislikedFoods: string[];
  mealsPerDay: number;
  dietaryPreferences: string[];
  restrictions: string[];
  goalNotes: string;
}

export interface WeeklyDayPlan {
  dayName: string;
  focus: string;
  isRest: boolean;
  durationMin: number;
  exercisesCount: number;
}


export type SubscriptionPlan = 'FREE' | 'PRO';

export type SubscriptionStatus = 
  | 'FREE'
  | 'TRIAL'
  | 'PRO_ACTIVE'
  | 'PRO_CANCELLED'
  | 'PRO_EXPIRED';

export type BillingCycle = 'monthly' | 'annual';

export type UserLevelTitle = 
  | 'PRINCIPIANTE'
  | 'DISCIPLINADO'
  | 'CONSTANTE'
  | 'ATLETA'
  | 'ÉLITE'
  | 'MASTER';

export interface AvatarCustomization {
  gender: 'male' | 'female';
  skinTone: string;
  outfitStyle: 'technical_pro' | 'stealth_dark' | 'vital_emerald' | 'urban_hoodie';
  tshirtColor: string;
  pantsColor: string;
  shoesColor: string;
  accessory: 'none' | 'smartband' | 'sweatband' | 'lifting_belt' | 'earphones';
  pose: 'athletic_ready' | 'arms_crossed' | 'champion' | 'stretch';
}

export type RewardStatus = 'PENDING' | 'CLAIMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';

export interface RedeemedReward {
  orderId: string;
  rewardId: string;
  rewardName: string;
  rewardType: 'physical';
  pointsSpent: number;
  streakRequirement?: number;
  date: string;
  status: RewardStatus;
  shippingDetails?: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    size?: string;
    color?: string;
  };
  trackingNumber?: string;
}

export interface VitaliaReward {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'puntos' | 'racha';
  requiredPoints?: number;
  requiredStreakDays?: number;
  imageType: 'cap' | 'tshirt' | 'bottle' | 'towel' | 'special_tshirt' | 'gymbag' | 'hoodie' | 'trophy' | 'annual_pack';
  tag?: string;
  specs: string[];
  availableSizes?: string[];
  isAnnualSpecial?: boolean;
}

export type TrainingGoalType = 'fuerza' | 'hipertrofia' | 'perdida_grasa' | 'rendimiento' | 'mixto';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  plan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  billingCycle?: BillingCycle;
  startDate?: string;
  renewsAt?: string;
  trialEndsAt?: string;
  isTrialActive?: boolean;
  
  // Three Separate Core Systems
  xp: number; // Sistema A: Para subir de nivel
  level: number;
  levelTitle: UserLevelTitle;
  
  streak: number; // Sistema B: Constancia en días
  bestStreak: number;
  lastActiveDate?: string;
  
  vitaliaPoints: number; // Sistema C: Moneda para canjear premios físicos
  processedEventIds: string[]; // Sistema anti-duplicación de eventos
  
  // Avatar & Rewards
  avatarCustomization: AvatarCustomization;
  redeemedRewards: RedeemedReward[];
  
  achievements: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt?: string;
  }>;
}

export interface ReminderSetting {
  id: string;
  title: string;
  description: string;
  time: string; // HH:mm
  type: 'breakfast' | 'lunch' | 'dinner' | 'water' | 'workout' | 'steps';
  enabled: boolean;
}

export interface DailyMission {
  id: string;
  title: string;
  xpReward: number;
  completed: boolean;
  isProExclusive: boolean;
}

export interface ProFeatureMetadata {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

