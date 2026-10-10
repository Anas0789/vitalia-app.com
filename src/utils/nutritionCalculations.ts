import { UserProfile, ExerciseCategory, ExerciseIntensity } from '../types';

/**
 * MET (Metabolic Equivalent of Task) values for various activities and intensities
 */
const MET_TABLE: Record<ExerciseCategory, Record<ExerciseIntensity, number>> = {
  caminar: {
    baja: 2.8,       // Paseo suave ~4 km/h
    moderada: 3.8,   // Caminata enérgica ~5.5 km/h
    alta: 5.0,       // Caminata rápida o ligera pendiente
    maxima: 6.5,     // Senderismo con inclinación
  },
  correr: {
    baja: 7.0,       // Trote suave ~8 km/h
    moderada: 9.8,   // Carrera ~10 km/h
    alta: 11.5,      // Carrera rápida ~12 km/h
    maxima: 14.0,    // Series o sprint ~14+ km/h
  },
  ciclismo: {
    baja: 4.0,       // Paseo recreativo ~15 km/h
    moderada: 6.8,   // Ciclismo moderado ~20 km/h
    alta: 8.5,       // Ciclismo intenso ~24 km/h
    maxima: 12.0,    // Competición / spinning muy intenso
  },
  pesas: {
    baja: 3.0,       // Máquinas ligeras / descansos largos
    moderada: 4.8,   // Entrenamiento clásico de hipertrofia
    alta: 6.0,       // Rutina intensa de fuerza / superseries
    maxima: 8.0,     // Crossfit / entrenamiento funcional de alta demanda
  },
  natacion: {
    baja: 4.8,       // Estilo libre suave
    moderada: 7.0,   // Nado moderado continuo
    alta: 9.0,       // Estilo crol rápido o braza intensa
    maxima: 11.0,    // Mariposa / series de máxima velocidad
  },
  futbol: {
    baja: 5.5,       // Toques / rondo suave
    moderada: 7.0,   // Entrenamiento con balón
    alta: 9.0,       // Partido amistoso completo
    maxima: 10.5,    // Partido de competición muy exigente
  },
  yoga: {
    baja: 2.3,       // Hatha suave o estiramientos
    moderada: 3.2,   // Vinyasa flow moderado
    alta: 4.5,       // Ashtanga / Power yoga
    maxima: 5.5,     // Bikram / Hot yoga exigente
  },
  otro: {
    baja: 3.5,
    moderada: 5.5,
    alta: 7.5,
    maxima: 10.0,
  },
};

/**
 * Calculates BMR (Tasa Metabólica Basal) using Mifflin-St Jeor formula:
 * Men: 10 x peso(kg) + 6.25 x altura(cm) - 5 x edad(años) + 5
 * Women: 10 x peso(kg) + 6.25 x altura(cm) - 5 x edad(años) - 161
 */
export function calculateBMR(profile: UserProfile): number {
  const { weight, height, age, gender } = profile;
  const base = 10 * weight + 6.25 * height - 5 * age;
  const bmr = gender === 'male' ? base + 5 : base - 161;
  return Math.round(bmr);
}

/**
 * Activity factor (NEAT - Non-Exercise Activity Thermogenesis)
 */
export function getActivityMultiplier(level: UserProfile['activityLevel']): number {
  switch (level) {
    case 'sedentary':
      return 1.2; // Trabajo de oficina, poco movimiento
    case 'light':
      return 1.375; // Algo de movimiento diario, tareas
    case 'moderate':
      return 1.55; // Actividad diaria moderada, estar de pie
    case 'very_active':
      return 1.725; // Trabajo físico activo o deporte intenso diario
    default:
      return 1.375;
  }
}

/**
 * Calculates Estimated Total Daily Energy Expenditure (TDEE base)
 */
export function calculateBaseTDEE(profile: UserProfile): number {
  const bmr = calculateBMR(profile);
  const factor = getActivityMultiplier(profile.activityLevel);
  return Math.round(bmr * factor);
}

/**
 * Calculates NEAT calories burned by steps
 * Roughly 0.04 kcal per step for an average adult
 */
export function calculateStepCalories(steps: number, weightKg: number = 70): number {
  // Approximate standard: ~0.04 - 0.045 kcal/step adjusted by weight ratio
  const factor = 0.04 * (weightKg / 70);
  return Math.round(steps * factor);
}

/**
 * Calculates calorie burn for an exercise session
 * Formula: Calories = MET * weight(kg) * (durationMin / 60)
 */
export function calculateExerciseCalories(
  category: ExerciseCategory,
  durationMinutes: number,
  intensity: ExerciseIntensity,
  userWeightKg: number
): number {
  const met = MET_TABLE[category]?.[intensity] || 5.0;
  const hours = Math.max(1, durationMinutes) / 60;
  const calories = met * userWeightKg * hours;
  return Math.round(calories);
}

/**
 * Recommended Daily Target Calories based on user goal
 */
export function calculateRecommendedCalories(profile: UserProfile): number {
  if (profile.customTargetCalories && profile.customTargetCalories > 800) {
    return profile.customTargetCalories;
  }

  const baseTdee = calculateBaseTDEE(profile);

  switch (profile.goal) {
    case 'lose_fat':
      // Healthy deficit ~20% (~400-500 kcal)
      return Math.max(1200, Math.round(baseTdee * 0.8));
    case 'gain_muscle':
      // Clean surplus ~10-15% (~250-350 kcal)
      return Math.round(baseTdee * 1.12);
    case 'fitness':
      // Athletic condition / recomp: balance with slight deficit
      return Math.round(baseTdee * 0.95);
    case 'maintain':
    default:
      return baseTdee;
  }
}

/**
 * Recommended Macronutrient split
 */
export function calculateRecommendedMacros(targetCalories: number, profile: UserProfile) {
  const { weight, goal } = profile;

  // Protein: 1.8g - 2.2g per kg depending on goal
  let proteinPerKg = 1.8;
  if (goal === 'lose_fat') proteinPerKg = 2.1; // Protect muscle in deficit
  if (goal === 'gain_muscle') proteinPerKg = 2.0;
  if (goal === 'fitness') proteinPerKg = 1.9;

  const proteinGrams = Math.round(weight * proteinPerKg);
  const proteinKcal = proteinGrams * 4;

  // Fat: ~25-28% of total calories
  const fatKcal = targetCalories * 0.27;
  const fatGrams = Math.round(fatKcal / 9);

  // Carbs: Remaining calories
  const remainingKcal = Math.max(200, targetCalories - (proteinKcal + fatKcal));
  const carbsGrams = Math.round(remainingKcal / 4);

  return {
    protein: proteinGrams,
    carbs: carbsGrams,
    fat: fatGrams,
  };
}
