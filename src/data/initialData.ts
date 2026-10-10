import { UserProfile, DayLog, Recipe, PlanDay, FoodItem, ExerciseItem, UserAccount } from '../types';

export const INITIAL_USER_PROFILE: UserProfile = {
  name: '',
  age: 28,
  gender: 'male',
  height: 175,
  weight: 70,
  activityLevel: 'moderate',
  goal: 'lose_fat',
  customTargetCalories: undefined,
  waterTargetMl: 2500,
  targetSteps: 10000,
  fitnessLevel: 'Principiante',
  trainingDaysPerWeek: 4,
  workoutPreference: 'mixto',
  workoutLocation: 'gym',
  onboardingCompleted: false,
};

export const INITIAL_USER_ACCOUNT: UserAccount = {
  id: `vitalia-user-${Math.random().toString(36).substring(2, 9)}`,
  name: '',
  email: '',
  plan: 'FREE',
  subscriptionStatus: 'FREE',
  xp: 0,
  level: 1,
  levelTitle: 'PRINCIPIANTE',
  streak: 1, // Día 1 de racha
  bestStreak: 1,
  lastActiveDate: new Date().toISOString().split('T')[0],
  vitaliaPoints: 50, // Bonificación de bienvenida
  processedEventIds: [],
  avatarCustomization: {
    gender: 'male',
    skinTone: '#E0AC69',
    outfitStyle: 'vital_emerald',
    tshirtColor: '#1E3A2F',
    pantsColor: '#181C1A',
    shoesColor: '#EBE8E1',
    accessory: 'smartband',
    pose: 'athletic_ready',
  },
  redeemedRewards: [],
  achievements: [
    {
      id: 'ach_first_step',
      title: 'Primer Paso en Vitalia',
      description: 'Creaste tu cuenta e iniciaste tu camino hacia una vida saludable.',
      icon: 'Footprints',
      unlockedAt: new Date().toISOString(),
    }
  ],
};

export const INITIAL_REMINDERS = [
  {
    id: 'rem_breakfast',
    title: 'Hora del desayuno',
    description: 'Comienza tu mañana registrando tu desayuno para planificar tu energía.',
    time: '08:30',
    type: 'breakfast' as const,
    enabled: true,
  },
  {
    id: 'rem_lunch',
    title: 'Registro del almuerzo',
    description: '¿Qué tal la comida? Anótala ahora para mantener tu balance en orden.',
    time: '14:00',
    type: 'lunch' as const,
    enabled: true,
  },
  {
    id: 'rem_water',
    title: 'Recuerda hidratarte',
    description: 'Tómate un vaso de agua fresca para alcanzar tus 2.5 litros.',
    time: '16:30',
    type: 'water' as const,
    enabled: true,
  },
  {
    id: 'rem_dinner',
    title: 'Registro de la cena',
    description: 'Cierra tu día registrando tu cena y revisa tus calorías restantes.',
    time: '21:00',
    type: 'dinner' as const,
    enabled: true,
  },
  {
    id: 'rem_steps',
    title: 'Resumen de pasos y actividad',
    description: 'Comprueba cuántos pasos te faltan antes de finalizar la jornada.',
    time: '19:30',
    type: 'steps' as const,
    enabled: true,
  },
];

export const INITIAL_DAILY_MISSIONS = [
  {
    id: 'mis_workout',
    title: 'Completa tu primer entrenamiento',
    xpReward: 50,
    completed: false,
    isProExclusive: false,
  },
  {
    id: 'mis_meals',
    title: 'Registra tu primera comida',
    xpReward: 40,
    completed: false,
    isProExclusive: false,
  },
  {
    id: 'mis_water',
    title: 'Beber 2 litros de agua',
    xpReward: 40,
    completed: false,
    isProExclusive: false,
  },
  {
    id: 'mis_steps',
    title: 'Alcanzar 5.000 pasos',
    xpReward: 60,
    completed: false,
    isProExclusive: false,
  },
  {
    id: 'mis_pro_photo',
    title: 'Análisis fotográfico con IA',
    xpReward: 100,
    completed: false,
    isProExclusive: true,
  },
  {
    id: 'mis_pro_coach',
    title: 'Consultar recomendación al Entrenador IA',
    xpReward: 80,
    completed: false,
    isProExclusive: true,
  },
];

export const COMMON_FOODS_DATABASE: Array<Omit<FoodItem, 'id' | 'timestamp' | 'mealType'>> = [
  { name: 'Pechuga de pollo a la plancha', portion: '150 g', calories: 248, protein: 34.5, carbs: 0, fat: 5.4 },
  { name: 'Arroz blanco cocido', portion: '120 g', calories: 156, protein: 3.2, carbs: 34.0, fat: 0.4 },
  { name: 'Arroz integral cocido', portion: '130 g', calories: 145, protein: 3.5, carbs: 30.0, fat: 1.2 },
  { name: 'Avena en copos integrales', portion: '50 g', calories: 185, protein: 6.8, carbs: 30.5, fat: 3.5 },
  { name: 'Huevo campero a la plancha', portion: '1 unidad (60 g)', calories: 78, protein: 6.5, carbs: 0.4, fat: 5.3 },
  { name: 'Dos huevos revueltos', portion: '2 unidades (120 g)', calories: 156, protein: 13.0, carbs: 0.8, fat: 10.6 },
  { name: 'Yogur griego natural 0%', portion: '150 g', calories: 88, protein: 15.0, carbs: 5.4, fat: 0.3 },
  { name: 'Salmón noruego a la plancha', portion: '150 g', calories: 312, protein: 31.0, carbs: 0, fat: 20.0 },
  { name: 'Atún al natural en conserva', portion: '80 g (escurrido)', calories: 85, protein: 19.5, carbs: 0, fat: 0.8 },
  { name: 'Aguacate Hass fresco', portion: '60 g (1/2 ud)', calories: 96, protein: 1.2, carbs: 5.1, fat: 9.0 },
  { name: 'Aceite de oliva virgen extra', portion: '10 ml (1 cda)', calories: 88, protein: 0, carbs: 0, fat: 10.0 },
  { name: 'Plátano de Canarias', portion: '1 unidad media (110 g)', calories: 98, protein: 1.2, carbs: 23.0, fat: 0.3 },
  { name: 'Manzana Fuji o Golden', portion: '1 unidad (160 g)', calories: 82, protein: 0.5, carbs: 21.0, fat: 0.2 },
  { name: 'Pan 100% integral masa madre', portion: '60 g (2 rebanadas)', calories: 148, protein: 5.8, carbs: 27.5, fat: 1.6 },
  { name: 'Lentejas cocidas con verduras', portion: '180 g', calories: 198, protein: 14.5, carbs: 29.0, fat: 1.8 },
  { name: 'Garbanzos cocidos', portion: '150 g', calories: 210, protein: 11.2, carbs: 32.0, fat: 3.8 },
  { name: 'Queso fresco batido 0%', portion: '150 g', calories: 72, protein: 13.5, carbs: 5.2, fat: 0.1 },
  { name: 'Frutos rojos variados (arándanos y frambuesas)', portion: '100 g', calories: 48, protein: 1.1, carbs: 10.2, fat: 0.4 },
  { name: 'Nueces peladas naturales', portion: '25 g', calories: 165, protein: 3.8, carbs: 3.4, fat: 16.2 },
  { name: 'Almendras crudas sin sal', portion: '25 g', calories: 145, protein: 5.2, carbs: 2.8, fat: 12.8 },
  { name: 'Ternera magra picada a la plancha', portion: '150 g', calories: 235, protein: 32.0, carbs: 0, fat: 11.5 },
  { name: 'Ensalada mixta (lechuga, tomate, pepino)', portion: '150 g', calories: 35, protein: 1.8, carbs: 6.5, fat: 0.3 },
  { name: 'Brócoli al vapor', portion: '150 g', calories: 52, protein: 4.2, carbs: 7.0, fat: 0.6 },
  { name: 'Patata cocida con piel', portion: '150 g', calories: 128, protein: 3.0, carbs: 28.5, fat: 0.2 },
  { name: 'Pasta integral cocida al dente', portion: '130 g', calories: 175, protein: 6.5, carbs: 34.0, fat: 1.1 },
  { name: 'Proteína de suero Whey 100%', portion: '30 g (1 cazo)', calories: 118, protein: 24.0, carbs: 2.2, fat: 1.4 },
  { name: 'Crema de cacahuete 100% natural', portion: '20 g (1 cda)', calories: 124, protein: 5.4, carbs: 3.2, fat: 10.2 },
  { name: 'Café solo con chorrito de leche desnatada', portion: '1 taza', calories: 22, protein: 1.2, carbs: 2.5, fat: 0.2 },
];

export const INITIAL_TODAY_FOODS: FoodItem[] = [];

export const INITIAL_TODAY_EXERCISES: ExerciseItem[] = [];

export const INITIAL_DAY_LOG: DayLog = {
  date: new Date().toISOString().split('T')[0],
  foods: [],
  exercises: [],
  steps: 0,
  waterMl: 0,
  weight: 70,
};

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    name: 'Bol de Avena Proteica con Frutos Rojos',
    category: 'desayuno',
    calories: 395,
    protein: 28,
    carbs: 48,
    fat: 7,
    prepTimeMin: 10,
    difficulty: 'Fácil',
    tags: ['Alta proteína', 'Rápidas', 'Desayuno'],
    imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=700&q=80',
    description: 'Avena cocida cremosa combinada con proteína aislada, frutos rojos silvestres y un toque de canela de Ceilán.',
    ingredients: [
      '50 g copos de avena integral',
      '150 ml bebida vegetal o agua',
      '25 g proteína de suero o vegetal sabor vainilla',
      '60 g arándanos y frambuesas frescas',
      '1 cucharadita de semillas de chía',
      'Canela en polvo al gusto'
    ],
    instructions: [
      'Calienta la avena con la bebida en un cazo a fuego medio durante 4 minutos removiendo suavemente.',
      'Retira del fuego y mezcla la proteína en polvo con un chorrito de agua para que no queden grumos.',
      'Vierte en un bol y decora con los frutos rojos y semillas de chía.'
    ]
  },
  {
    id: 'rec-2',
    name: 'Salmón Teriyaki al Horno con Espárragos y Arroz',
    category: 'comida',
    calories: 520,
    protein: 42,
    carbs: 44,
    fat: 18,
    prepTimeMin: 22,
    difficulty: 'Fácil',
    tags: ['Alta proteína', 'Comida', 'Saludable'],
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=700&q=80',
    description: 'Lomo de salmón fresco glaseado con salsa teriyaki baja en azúcares, acompañado de espárragos trigueros al dente.',
    ingredients: [
      '160 g lomo de salmón fresco',
      '120 g arroz basmati o jazmín cocido',
      '100 g espárragos verdes trigueros',
      '1 cucharada salsa de soja baja en sal y jengibre',
      '1 cucharadita semillas de sésamo tostado'
    ],
    instructions: [
      'Precalienta el horno a 190°C con calor arriba y abajo.',
      'Coloca el salmón y los espárragos en una bandeja forrada con papel vegetal y pincela con la mezcla de soja y jengibre.',
      'Hornea durante 14-16 minutos y sirve junto al arroz caliente espolvoreando sésamo.'
    ]
  },
  {
    id: 'rec-3',
    name: 'Tiras de Pollo Crujiente Airfryer con Bonitato',
    category: 'comida',
    calories: 460,
    protein: 45,
    carbs: 42,
    fat: 9,
    prepTimeMin: 18,
    difficulty: 'Fácil',
    tags: ['Alta proteína', 'Rápidas', 'Comida'],
    imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=700&q=80',
    description: 'Pechuga marinada con pimentón de la Vera y ajo, cocinada en freidora de aire con crujiente perfecto.',
    ingredients: [
      '170 g pechuga de pollo cortada en tiras',
      '150 g boniato cortado en bastones',
      '1 cucharadita pimentón dulce o ahumado',
      '1 cucharadita ajo granulado y orégano',
      '5 ml aceite de oliva virgen extra en spray'
    ],
    instructions: [
      'Adereza el pollo y el boniato con las especias y una pulverización de aceite de oliva.',
      'Introduce en la airfryer a 195°C durante 14 minutos agitando a mitad de tiempo.',
      'Acompaña con salsa de yogur o mostaza Dijon.'
    ]
  },
  {
    id: 'rec-4',
    name: 'Tortilla Abierta de Espinacas, Champiñones y Feta',
    category: 'cena',
    calories: 330,
    protein: 24,
    carbs: 8,
    fat: 21,
    prepTimeMin: 12,
    difficulty: 'Fácil',
    tags: ['Bajas calorías', 'Cena', 'Rápidas'],
    imageUrl: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=700&q=80',
    description: 'Cena saciante y ligera repleta de micronutrientes, magnesio y proteína de alto valor biológico.',
    ingredients: [
      '2 huevos camperos + 1 clara de huevo',
      '80 g espinacas baby frescas',
      '70 g champiñones laminados',
      '25 g queso feta desmenuzado',
      'Pimienta negra recién molida y sal marina'
    ],
    instructions: [
      'Saltea los champiñones y espinacas en sartén antiadherente durante 3 minutos hasta que reduzcan.',
      'Bate los huevos con la clara e incorpora a la sartén a fuego medio-bajo.',
      'Corona con el queso feta, tapa la sartén 3 minutos y sirve jugosa.'
    ]
  },
  {
    id: 'rec-5',
    name: 'Tostada de Centeno con Aguacate y Huevo Poché',
    category: 'desayuno',
    calories: 310,
    protein: 15,
    carbs: 26,
    fat: 16,
    prepTimeMin: 8,
    difficulty: 'Fácil',
    tags: ['Desayuno', 'Rápidas', 'Saludable'],
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=700&q=80',
    description: 'Un clásico del desayuno wellness que aporta grasas monoinsaturadas y energía de liberación lenta.',
    ingredients: [
      '1 rebanada grande de pan de centeno o masa madre (50g)',
      '1/2 aguacate maduro machacado con limón',
      '1 huevo campero poché o a la plancha',
      'Copos de chile dulce o pimentón',
      'Sal en escamas'
    ],
    instructions: [
      'Tuesta el pan hasta que quede dorado y crujiente.',
      'Unta el aguacate triturado con zumo de limón y una pizca de sal.',
      'Coloca el huevo encima con la yema templada y espolvorea copos de chile.'
    ]
  },
  {
    id: 'rec-6',
    name: 'Pudin de Chía con Mango y Leche de Coco Ligera',
    category: 'snack',
    calories: 220,
    protein: 7,
    carbs: 24,
    fat: 10,
    prepTimeMin: 5,
    difficulty: 'Fácil',
    tags: ['Bajas calorías', 'Rápidas', 'Snack'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
    description: 'Snack digestivo rico en fibra prebiótica soluble, ácidos grasos Omega-3 y vitamina C.',
    ingredients: [
      '20 g semillas de chía ecológicas',
      '120 ml leche de almendras o coco ligera',
      '60 g mango maduro troceado',
      '1 pizca de canela o esencia de vainilla'
    ],
    instructions: [
      'Mezcla las semillas de chía con la bebida vegetal y la vainilla en un vaso.',
      'Deja reposar 20 minutos (o durante la noche en la nevera) hasta formar textura de pudin.',
      'Añade el mango troceado por encima y disfruta bien frío.'
    ]
  }
];

export const INITIAL_PLAN_TODAY: PlanDay = {
  dayTitle: 'Plan Personalizado para Hoy',
  focus: 'Déficit calórico óptimo con alta saciedad y preservación de masa muscular',
  meals: {
    breakfast: {
      name: 'Avena cocida con yogur griego y frutos rojos',
      calories: 420,
      protein: 26,
      carbs: 48,
      fat: 9,
      description: 'Combinación balanceada de carbohidratos complejos de absorción lenta con proteína láctea de alta asimilación.'
    },
    lunch: {
      name: 'Pechuga de pollo a la plancha con arroz integral y verduras al wok',
      calories: 620,
      protein: 52,
      carbs: 64,
      fat: 12,
      description: 'Comida rica en aminoácidos esenciales, fibra dietética y vitaminas del complejo B para mantener energía sostenida.'
    },
    dinner: {
      name: 'Lomo de salmón a la plancha con espárragos trigueros y patata asada',
      calories: 510,
      protein: 38,
      carbs: 28,
      fat: 16,
      description: 'Cena reconfortante y ligera con ácidos grasos Omega-3 antiinflamatorios que favorecen la recuperación neuromuscular.'
    },
    snacks: {
      name: 'Manzana verde con nueces y una infusión digestiva',
      calories: 220,
      protein: 4,
      carbs: 26,
      fat: 11,
      description: 'Snack saciante de media tarde para evitar picos de insulina y controlar el apetito nocturno.'
    }
  },
  workout: {
    title: 'Entrenamiento de Tren Superior e Hipertrofia Funcional',
    durationMin: 45,
    estimatedBurn: 320,
    intensity: 'Moderada-Alta',
    exercises: [
      'Press banca con mancuernas (4 series x 10 repeticiones)',
      'Remo con mancuerna a una mano (4 series x 12 repeticiones)',
      'Press militar de hombros con mancuernas (3 series x 12 repeticiones)',
      'Face pulls en polea o bandas para salud escapular (3 series x 15 repeticiones)',
      'Plancha abdominal isométrica (3 series x 40 segundos)'
    ],
    advice: 'Realiza 5 minutos de movilidad previa de hombros y muñecas. Mantén 75 segundos de descanso entre series.'
  },
  activity: {
    targetSteps: 8500,
    recommendation: 'Haz una caminata activa de 15 a 20 minutos al aire libre después del almuerzo para mejorar la respuesta glucémica.'
  }
};

export const INITIAL_PLAN_TOMORROW: PlanDay = {
  dayTitle: 'Plan Personalizado para Mañana',
  focus: 'Activación metabólica, flexibilidad y recuperación activa',
  meals: {
    breakfast: {
      name: 'Tortitas de avena y plátano con una cucharadita de miel pura',
      calories: 440,
      protein: 24,
      carbs: 58,
      fat: 10,
      description: 'Desayuno enérgico y digestivo ideal para afrontar una jornada activa.'
    },
    lunch: {
      name: 'Guiso ligero de lentejas con verduras y pechuga de pavo',
      calories: 580,
      protein: 46,
      carbs: 62,
      fat: 9,
      description: 'Plato tradicional de legumbres con alto aporte de hierro vegetal, zinc y fibra prebiótica.'
    },
    dinner: {
      name: 'Revuelto de 2 huevos con champiñones, gambas y espinacas tiernas',
      calories: 390,
      protein: 34,
      carbs: 12,
      fat: 16,
      description: 'Cena rápida de preparar, muy baja en densidad calórica y altísima densidad nutricional.'
    },
    snacks: {
      name: 'Yogur de kéfir natural con semillas de chía y kiwi',
      calories: 190,
      protein: 9,
      carbs: 20,
      fat: 6,
      description: 'Aporte de probióticos vivos y vitamina C para la salud intestinal y el sistema inmune.'
    }
  },
  workout: {
    title: 'Sesión de Tren Inferior y Movilidad Articular',
    durationMin: 45,
    estimatedBurn: 340,
    intensity: 'Moderada',
    exercises: [
      'Sentadillas con mancuernas o goblet squat (4 series x 10 repeticiones)',
      'Peso muerto rumano con mancuernas (4 series x 10 repeticiones)',
      'Zancadas hacia atrás alternas (3 series x 12 por pierna)',
      'Elevación de talones para gemelos (3 series x 15 repeticiones)',
      '10 minutos de estiramientos dinámicos de cadera y flexores'
    ],
    advice: 'Concéntrate en la fase excéntrica controlada (3 segundos de bajada) para maximizar el estímulo con pesos moderados.'
  },
  activity: {
    targetSteps: 10000,
    recommendation: 'Aprovecha para desplazarte a pie en trayectos cortos o utilizar escaleras para sumar pasos de calidad.'
  }
};

export const PAST_WEEK_STATS = [
  { day: 'Lun', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Mar', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Mié', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Jue', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Vie', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Sáb', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
  { day: 'Hoy', date: '', caloriesIn: 0, caloriesBurned: 0, steps: 0, weight: 0 },
];
