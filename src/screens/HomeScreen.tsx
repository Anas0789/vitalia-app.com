import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  Plus, 
  Flame, 
  Activity, 
  Scale, 
  Calendar, 
  Droplet, 
  Footprints, 
  ArrowRight, 
  Sparkles, 
  Info,
  ChevronRight,
  TrendingUp, 
  BookOpen, 
  Crown, 
  Dumbbell,
  Target,
  Check
} from 'lucide-react';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { VitaliaCoach } from '../components/VitaliaCoach';

export const HomeScreen: React.FC = () => {
  const {
    userProfile,
    userAccount,
    dailyMissions,
    claimMission,
    targetCalories,
    consumedCalories,
    exerciseBurnedCalories,
    totalActivityBurn,
    balanceCalories,
    remainingCalories,
    consumedProtein,
    consumedCarbs,
    consumedFat,
    targetMacros,
    dayLog,
    addWater,
    bmr,
    baseTdee,
    openAddFoodModal,
    setIsAddExerciseModalOpen,
    setActiveScreen,
    setIsAssistantOpen,
    isPro,
  } = useVitalia();

  const coachGender: 'male' | 'female' = userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male');
  const isFemaleCoach = coachGender === 'female';
  const coachName = isFemaleCoach ? 'Elena' : 'Alex';

  // Progress percentage for circular gauge
  const progressPercent = Math.min(100, Math.round((consumedCalories / targetCalories) * 100));
  const strokeDashoffset = 440 - (440 * Math.min(100, progressPercent)) / 100;

  // Greeting based on current hour
  const currentHour = new Date().getHours();
  let greeting = 'Buenos días';
  if (currentHour >= 14 && currentHour < 20) {
    greeting = 'Buenas tardes';
  } else if (currentHour >= 20 || currentHour < 6) {
    greeting = 'Buenas noches';
  }

  // First uncompleted daily mission
  const activeMission = dailyMissions.find(m => !m.completed) || dailyMissions[0];

  return (
    <div className="space-y-6 pb-24">
      
      {/* 1. Header Greeting & Gamification Badges */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
            {greeting}, {userProfile.name} 👋
          </h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-xs font-black uppercase tracking-wider bg-emerald-100 text-[#1E3A2F] px-3 py-0.5 rounded-full border border-emerald-200 shadow-2xs">
              NIVEL {userAccount.level} • {userAccount.levelTitle || 'PRINCIPIANTE'}
            </span>
            <span className="text-xs font-black text-amber-800 bg-amber-50 px-3 py-0.5 rounded-full border border-amber-200 shadow-2xs flex items-center gap-1">
              <span>⭐</span>
              <span>{userAccount.xp} XP</span>
            </span>
            <span className="text-xs font-black text-amber-900 bg-amber-100/80 px-3 py-0.5 rounded-full border border-amber-300 shadow-2xs flex items-center gap-1">
              <span>🪙</span>
              <span>{userAccount.vitaliaPoints || 0} pts</span>
            </span>
            <span className="text-xs font-black text-orange-900 bg-orange-100/80 px-3 py-0.5 rounded-full border border-orange-300 shadow-2xs flex items-center gap-1">
              <span>🔥</span>
              <span>{userAccount.streak || 1}d racha</span>
            </span>
          </div>
        </div>

        {/* Quick Assistant Launcher Badge */}
        <button
          onClick={() => setIsAssistantOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#2D5A43] text-xs font-semibold hover:bg-emerald-100 transition shadow-xs cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Vitalia AI</span>
        </button>
      </div>

      {/* 2. PROTAGONISTA: VITALIA COACH A TU LADO (CARD HERO) */}
      <div className="bg-gradient-to-br from-[#121915] via-[#0E1511] to-[#0A0F0D] rounded-3xl p-5 sm:p-6 border border-[#00E599]/25 shadow-2xl flex flex-col sm:flex-row items-center gap-5 sm:gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#00E599]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="shrink-0">
          <VitaliaCoach
            state="greeting"
            size="md"
            coachGender={coachGender}
            showStatusPill={true}
            onClick={() => setActiveScreen('entrenador')}
            interactive={true}
          />
        </div>

        <div className="flex-1 w-full space-y-3 text-center sm:text-left z-10">
          <div className="space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#00E599] bg-[#00E599]/15 px-2.5 py-0.5 rounded-full border border-[#00E599]/30">
                VITALIA COACH
              </span>
              <span className="text-[11px] text-stone-400 font-semibold">• {coachName}, tu {isFemaleCoach ? 'entrenadora' : 'entrenador'} personal</span>
            </div>
            <h3 className="text-base sm:text-lg font-black font-heading text-white leading-snug">
              {dayLog.exercises.length === 0 
                ? `«¡${greeting}, ${userProfile.name}! Hoy tu sesión recomendada es ${userProfile.workoutPreference === 'fuerza' ? 'fuerza y sobrecarga progresiva' : 'acondicionamiento integral'}. ¿Listo para darlo todo?»`
                : `«¡Gran trabajo hoy, ${userProfile.name}! Ya has completado ${dayLog.exercises.length} ejercicio(s). Mantén la hidratación y descanso activo.»`}
            </h3>
            <p className="text-xs text-stone-400">
              Hablamos por voz o texto: adapto tu entrenamiento a tu tiempo real, fatiga o dolores sin inventar datos.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
            <button
              onClick={() => setActiveScreen('entrenador')}
              className="w-full sm:w-auto px-4.5 py-2.5 bg-[#00E599] hover:bg-[#00c985] text-black rounded-2xl text-xs font-black transition shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 fill-black" />
              <span>Hablar con Coach {coachName}</span>
            </button>

            <button
              onClick={() => setActiveScreen('entrenador')}
              className="w-full sm:w-auto px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
            >
              <Dumbbell className="w-3.5 h-3.5 text-[#00E599]" />
              <span>Ver sesión guiada</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress towards Physical Rewards */}
      <div 
        onClick={() => setActiveScreen('recompensas')}
        className="bg-gradient-to-r from-amber-50 via-white to-emerald-50/60 p-4 rounded-3xl border border-amber-200/90 shadow-2xs flex items-center justify-between cursor-pointer hover:border-amber-300 transition group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center text-lg shrink-0 shadow-2xs group-hover:scale-105 transition">
            🎁
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-900">
                Premios Físicos VITALIA
              </span>
              <span className="text-[10px] font-bold text-stone-500">
                🪙 {userAccount.vitaliaPoints || 0} pts
              </span>
            </div>
            <p className="text-xs font-bold text-stone-800">
              {(userAccount.vitaliaPoints || 0) < 100 
                ? `Te faltan ${100 - (userAccount.vitaliaPoints || 0)} puntos para la Gorra Oficial VITALIA.` 
                : (userAccount.vitaliaPoints || 0) < 200 
                ? `¡Ya puedes pedir la Gorra! Te faltan ${200 - (userAccount.vitaliaPoints || 0)} pts para la Camiseta.` 
                : `¡Tienes premios disponibles para canjear gratis!`}
            </p>
          </div>
        </div>

        <div className="w-8 h-8 rounded-full bg-white border border-stone-200 text-stone-600 group-hover:bg-[#1E3A2F] group-hover:text-white flex items-center justify-center transition shrink-0">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>

      {/* 2. Resumen destacado de CALORÍAS: Consumidas, Objetivo, Restantes */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between pb-1 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#2D5A43]" />
            <span className="text-xs font-black font-heading text-stone-700 uppercase tracking-wider">
              CALORÍAS
            </span>
          </div>
          <span className="text-[11px] font-semibold text-stone-400">
            {progressPercent}% del objetivo diario
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
          {/* Consumidas */}
          <div className="bg-[#FAF9F7] p-3 sm:p-4 rounded-2xl border border-stone-200/70">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Consumidas
            </span>
            <div className="text-lg sm:text-2xl font-black font-heading text-stone-900 mt-1">
              {consumedCalories.toLocaleString('es-ES')}
            </div>
            <span className="text-[10px] text-stone-400 font-medium">kcal</span>
          </div>

          {/* Objetivo */}
          <div className="bg-[#FAF9F7] p-3 sm:p-4 rounded-2xl border border-stone-200/70">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Objetivo
            </span>
            <div className="text-lg sm:text-2xl font-black font-heading text-[#2D5A43] mt-1">
              {targetCalories.toLocaleString('es-ES')}
            </div>
            <span className="text-[10px] text-stone-400 font-medium">kcal</span>
          </div>

          {/* Restantes */}
          <div className="bg-[#FAF9F7] p-3 sm:p-4 rounded-2xl border border-stone-200/70">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Restantes
            </span>
            <div className="text-lg sm:text-2xl font-black font-heading text-[#181C1A] mt-1">
              {remainingCalories.toLocaleString('es-ES')}
            </div>
            <span className="text-[10px] text-stone-400 font-medium">kcal</span>
          </div>
        </div>
      </div>

      {/* 2. Main Circular Progress - CALORÍAS RESTANTES */}
      <div className="bg-white rounded-[32px] p-6 shadow-xs border border-stone-200/70 relative overflow-hidden flex flex-col items-center justify-center">
        <div className="relative w-56 h-56 flex items-center justify-center">
          {/* SVG Circular Gauge */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
            {/* Background track */}
            <circle
              cx="80"
              cy="80"
              r="70"
              className="stroke-[#EBE8E1]"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Progress bar with smooth green color */}
            <circle
              cx="80"
              cy="80"
              r="70"
              className="stroke-[#2D5A43] transition-all duration-1000 ease-out"
              strokeWidth="12"
              strokeDasharray="440"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Central text content as requested in prompt */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-black font-heading text-[#181C1A] tracking-tight">
              {remainingCalories.toLocaleString('es-ES')}
            </span>
            <span className="text-sm font-semibold text-[#2D5A43] uppercase tracking-wider">
              kcal
            </span>
            <span className="text-xs font-medium text-stone-500 mt-0.5">
              restantes
            </span>
            <span className="text-[11px] font-medium text-stone-400 mt-2 px-2.5 py-0.5 rounded-full bg-stone-100">
              {progressPercent}% completado
            </span>
          </div>
        </div>

        {/* Small subtitle indicator */}
        <div className="mt-4 text-xs text-stone-500 flex items-center gap-1.5">
          <span>Meta: {targetCalories} kcal</span>
          <span>•</span>
          <span>Ingeridas: {consumedCalories} kcal</span>
        </div>
      </div>

      {/* 3. Three Cards: INGESTA, GASTO, BALANCE */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* INGESTA */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ingesta</span>
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-xl font-bold font-heading text-[#181C1A]">
              {consumedCalories.toLocaleString('es-ES')}
            </div>
            <div className="text-[11px] text-stone-500">kcal</div>
          </div>
        </div>

        {/* GASTO */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5 text-amber-600" />
            <span>Gasto</span>
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-xl font-bold font-heading text-[#181C1A]">
              {totalActivityBurn.toLocaleString('es-ES')}
            </div>
            <div className="text-[11px] text-stone-500">kcal ejercicio</div>
          </div>
        </div>

        {/* BALANCE */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase tracking-wider">
            <Scale className="w-3.5 h-3.5 text-stone-600" />
            <span>Balance</span>
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-xl font-bold font-heading text-[#181C1A]">
              {balanceCalories.toLocaleString('es-ES')}
            </div>
            <div className="text-[11px] text-stone-500">kcal neto</div>
          </div>
        </div>
      </div>

      {/* 4. MACRONUTRIENTES */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-heading text-[#181C1A] uppercase tracking-wider">
            Macronutrientes de hoy
          </h3>
          <span className="text-xs text-stone-400 font-medium">Consumido / Objetivo</span>
        </div>

        {/* Proteins */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-700">Proteínas</span>
            <span className="text-stone-500 font-medium">
              <strong className="text-emerald-800 font-bold">{consumedProtein}g</strong> / {targetMacros.protein}g
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2D5A43] rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (consumedProtein / targetMacros.protein) * 100)}%` }}
            />
          </div>
        </div>

        {/* Carbs */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-700">Carbohidratos</span>
            <span className="text-stone-500 font-medium">
              <strong className="text-amber-800 font-bold">{consumedCarbs}g</strong> / {targetMacros.carbs}g
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (consumedCarbs / targetMacros.carbs) * 100)}%` }}
            />
          </div>
        </div>

        {/* Fats */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-700">Grasas</span>
            <span className="text-stone-500 font-medium">
              <strong className="text-stone-800 font-bold">{consumedFat}g</strong> / {targetMacros.fat}g
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-600 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (consumedFat / targetMacros.fat) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* PWA Mobile App Download / Install Prompt */}
      <PWAInstallBanner />

      {/* 5. TRES ACCESOS RÁPIDOS solicitados en el prompt */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
          Accesos rápidos
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          
          {/* + Añadir comida */}
          <button
            onClick={() => openAddFoodModal('search')}
            className="flex items-center justify-between sm:justify-center gap-2 p-3.5 rounded-2xl bg-[#2D5A43] text-white hover:bg-[#234735] transition shadow-xs text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>Añadir comida</span>
            </div>
            <ChevronRight className="w-4 h-4 sm:hidden text-white/70" />
          </button>

          {/* + Añadir ejercicio */}
          <button
            onClick={() => setIsAddExerciseModalOpen(true)}
            className="flex items-center justify-between sm:justify-center gap-2 p-3.5 rounded-2xl bg-white border border-stone-200 text-stone-800 hover:border-[#2D5A43] hover:text-[#2D5A43] transition shadow-xs text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2D5A43]" />
              <span>Añadir ejercicio</span>
            </div>
            <ChevronRight className="w-4 h-4 sm:hidden text-stone-400" />
          </button>

          {/* Ver plan de hoy */}
          <button
            onClick={() => setActiveScreen('plan')}
            className="flex items-center justify-between sm:justify-center gap-2 p-3.5 rounded-2xl bg-[#F0EFE9] border border-stone-300/60 text-[#181C1A] hover:bg-[#EAE8E0] transition shadow-xs text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#2D5A43]" />
              <span>Ver plan de hoy</span>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500" />
          </button>
        </div>
      </div>

      {/* ENTRENAMIENTO */}
      <div 
        onClick={() => setActiveScreen('entrenador')}
        className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:border-[#2D5A43]/50 transition cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-[#2D5A43] px-2.5 py-0.5 rounded-full border border-emerald-200">
              ENTRENAMIENTO
            </span>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-600 fill-amber-600" />
              <span>Coach Personal 1 a 1</span>
            </span>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">+175 XP</span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#181D1A] text-[#34D399] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold font-heading text-[#181C1A]">
                {dayLog.exercises.length === 0 ? 'Sin entrenamiento todavía' : `${dayLog.exercises.length} ejercicios completados`}
              </h3>
              <p className="text-xs text-stone-500">
                {dayLog.exercises.length === 0 
                  ? 'Entrenamiento de hoy: PIERNA • Sentadillas & Fuerza con modelo 3D' 
                  : `${exerciseBurnedCalories} kcal quemadas en actividad`}
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-stone-100 group-hover:bg-[#2D5A43] group-hover:text-white flex items-center justify-center text-stone-600 transition shrink-0">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* MISIÓN DE HOY */}
      {activeMission && (
        <div className="bg-gradient-to-r from-emerald-50 to-[#F0F5F2] rounded-3xl p-4.5 border border-emerald-200/80 shadow-2xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1E3A2F] text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#2D5A43]">
                  Misión de hoy
                </span>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100/70 px-1.5 py-0.2 rounded">
                  +{activeMission.xpReward} XP
                </span>
              </div>
              <h4 className="text-sm font-bold text-stone-900 mt-0.5">
                {activeMission.title}
              </h4>
            </div>
          </div>

          {activeMission.completed ? (
            <span className="px-3 py-1.5 rounded-xl bg-emerald-200 text-[#1E3A2F] text-xs font-bold flex items-center gap-1 shrink-0">
              <Check className="w-3.5 h-3.5" />
              Hecho
            </span>
          ) : (
            <button
              onClick={() => claimMission(activeMission.id)}
              className="px-3.5 py-1.5 rounded-xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white text-xs font-bold shadow-xs transition active:scale-95 shrink-0 cursor-pointer"
            >
              Completar
            </button>
          )}
        </div>
      )}

      {/* 6. ACTIVIDAD y HIDRATACIÓN Quick Trackers */}
      <div className="grid grid-cols-2 gap-3">
        {/* ACTIVIDAD */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span className="flex items-center gap-1.5">
              <Footprints className="w-4 h-4 text-[#2D5A43]" />
              <strong className="text-xs font-black uppercase tracking-wider text-stone-700">ACTIVIDAD</strong>
            </span>
            <span className="text-[11px] font-bold text-stone-400">{userProfile.targetSteps.toLocaleString('es-ES')} meta</span>
          </div>
          <div className="my-2">
            <span className="text-[11px] text-stone-400 font-bold uppercase block">Pasos</span>
            <span className="text-2xl font-black font-heading text-[#181C1A]">
              {dayLog.steps.toLocaleString('es-ES')}
            </span>
          </div>
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2D5A43] rounded-full"
              style={{ width: `${Math.min(100, (dayLog.steps / userProfile.targetSteps) * 100)}%` }}
            />
          </div>
        </div>

        {/* HIDRATACIÓN */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span className="flex items-center gap-1.5">
              <Droplet className="w-4 h-4 text-sky-500" />
              <strong className="text-xs font-black uppercase tracking-wider text-stone-700">HIDRATACIÓN</strong>
            </span>
            <button
              onClick={() => addWater(250)}
              className="text-[11px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md hover:bg-sky-100 cursor-pointer"
            >
              +250ml
            </button>
          </div>
          <div className="my-2">
            <span className="text-2xl font-black font-heading text-[#181C1A]">
              {(dayLog.waterMl / 1000).toFixed(1)}
            </span>
            <span className="text-xs text-stone-500 ml-1">/ {(userProfile.waterTargetMl / 1000).toFixed(1)} L</span>
            <span className="text-[10px] text-stone-400 block font-medium">({dayLog.waterMl} / {userProfile.waterTargetMl} ml)</span>
          </div>
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-400 rounded-full"
              style={{ width: `${Math.min(100, (dayLog.waterMl / userProfile.waterTargetMl) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 7. Pequeño resumen del día & LÓGICA DE CALORÍAS TRANSPARENTE */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#2D5A43]" />
            <h3 className="text-sm font-bold font-heading text-[#181C1A]">
              Cómo calculamos tu estimación energética
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
            Mifflin-St Jeor
          </span>
        </div>

        <p className="text-xs text-stone-600 leading-relaxed">
          En Vitalia diferenciamos tu <strong>gasto basal</strong>, tu <strong>actividad rutinaria</strong> y tus <strong>ejercicios específicos</strong> para que conozcas exactamente la procedencia de cada caloría:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
          <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100">
            <span className="text-[10px] text-stone-400 block">1. Metabolismo Basal</span>
            <strong className="text-stone-800 text-sm">{bmr} kcal</strong>
            <span className="text-[10px] text-stone-500 block">Gasto vital en reposo</span>
          </div>
          <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100">
            <span className="text-[10px] text-stone-400 block">2. Actividad / Pasos</span>
            <strong className="text-stone-800 text-sm">~{Math.round(dayLog.steps * 0.04)} kcal</strong>
            <span className="text-[10px] text-stone-500 block">NEAT de hoy</span>
          </div>
          <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100">
            <span className="text-[10px] text-stone-400 block">3. Ejercicio Activo</span>
            <strong className="text-amber-800 text-sm">{exerciseBurnedCalories} kcal</strong>
            <span className="text-[10px] text-stone-500 block">Sesiones registradas</span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-100">
            <span className="text-[10px] text-emerald-700 block">4. Gasto Total GET</span>
            <strong className="text-[#2D5A43] text-sm">~{bmr + Math.round(dayLog.steps * 0.04) + exerciseBurnedCalories} kcal</strong>
            <span className="text-[10px] text-emerald-800 block">Estimación acumulada</span>
          </div>
        </div>

        {/* Explore more cards: Recetas & Estadísticas */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={() => setActiveScreen('recetas')}
            className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 transition text-left text-xs font-semibold text-stone-800"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2D5A43]" />
              <span>Ver Recetas Saludables</span>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>

          <button
            onClick={() => setActiveScreen('estadisticas')}
            className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 transition text-left text-xs font-semibold text-stone-800"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <span>Ver Estadísticas</span>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>
        </div>

      </div>

    </div>
  );
};
