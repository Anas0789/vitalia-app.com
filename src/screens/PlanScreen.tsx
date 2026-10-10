import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { PlanDay, MealType } from '../types';
import { 
  Sparkles, 
  Coffee, 
  Sun, 
  Moon, 
  Apple, 
  Dumbbell, 
  Footprints, 
  Plus, 
  Check, 
  RefreshCw,
  Flame,
  ArrowRight,
  Lock,
  Crown
} from 'lucide-react';

export const PlanScreen: React.FC = () => {
  const {
    userProfile,
    planToday,
    planTomorrow,
    setPlanToday,
    setPlanTomorrow,
    addFoodItem,
    addExerciseItem,
    setActiveScreen,
    isPro,
    openPaywall,
  } = useVitalia();

  const [selectedDayType, setSelectedDayType] = useState<'today' | 'tomorrow'>('today');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [loggedItemsState, setLoggedItemsState] = useState<Record<string, boolean>>({});

  const currentPlan: PlanDay = selectedDayType === 'today' ? planToday : planTomorrow;

  // Regenerate plan with AI
  const handleRegeneratePlan = async () => {
    if (!isPro) {
      openPaywall('custom_plan_ai');
      return;
    }

    setIsRegenerating(true);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          dayType: selectedDayType,
        }),
      });
      const data = await res.json();
      if (selectedDayType === 'today') {
        setPlanToday(data);
      } else {
        setPlanTomorrow(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegenerating(false);
    }
  };

  // One-click log meal into user dayLog
  const handleLogMeal = (mealKey: 'breakfast' | 'lunch' | 'dinner' | 'snacks', mealType: MealType) => {
    const meal = currentPlan.meals[mealKey];
    addFoodItem({
      name: meal.name,
      portion: '1 ración según plan',
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      mealType,
      source: 'manual',
    });
    setLoggedItemsState((prev) => ({ ...prev, [`${selectedDayType}-${mealKey}`]: true }));
  };

  // One-click log workout
  const handleLogWorkout = () => {
    const w = currentPlan.workout;
    addExerciseItem({
      category: 'pesas',
      title: w.title,
      durationMinutes: w.durationMin,
      intensity: 'alta',
      caloriesBurned: w.estimatedBurn,
      notes: w.advice,
    });
    setLoggedItemsState((prev) => ({ ...prev, [`${selectedDayType}-workout`]: true }));
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title & AI Regenerate */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
            Plan Personalizado
          </h1>
          <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
            Nutrición y entrenamiento adaptados a tu objetivo de {userProfile.goal === 'lose_fat' ? 'pérdida de grasa' : userProfile.goal === 'gain_muscle' ? 'ganancia muscular' : 'mantenimiento'}
          </p>
        </div>

        <button
          onClick={handleRegeneratePlan}
          disabled={isRegenerating}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white border border-stone-200 text-[#2D5A43] text-xs font-semibold hover:border-[#2D5A43] hover:bg-emerald-50/50 transition shadow-xs"
        >
          {isRegenerating ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          )}
          <span>{isRegenerating ? 'Generando con IA...' : 'Regenerar plan con IA'}</span>
        </button>
      </div>

      {/* Selector: Plan de hoy / Plan de mañana as requested in prompt */}
      <div className="flex p-1 bg-stone-200/60 rounded-2xl">
        <button
          onClick={() => setSelectedDayType('today')}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
            selectedDayType === 'today'
              ? 'bg-white text-[#181C1A] shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Tu plan para hoy
        </button>
        <button
          onClick={() => setSelectedDayType('tomorrow')}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
            selectedDayType === 'tomorrow'
              ? 'bg-white text-[#181C1A] shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Plan de mañana
        </button>
      </div>

      {/* Focus banner */}
      <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-3xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
              Enfoque del día
            </span>
            <span className="text-xs font-bold text-[#181C1A] block">
              {currentPlan.focus}
            </span>
          </div>
        </div>
      </div>

      {/* Meals sections requested: DESAYUNO, COMIDA, CENA, SNACKS */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
          Plan de alimentación ({currentPlan.meals.breakfast.calories + currentPlan.meals.lunch.calories + currentPlan.meals.dinner.calories + currentPlan.meals.snacks.calories} kcal)
        </div>

        {/* 1. DESAYUNO */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Coffee className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Desayuno
              </span>
            </div>
            <span className="text-xs font-bold text-[#2D5A43]">
              ≈ {currentPlan.meals.breakfast.calories} kcal
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#181C1A] pt-1">
            {currentPlan.meals.breakfast.name}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            {currentPlan.meals.breakfast.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <div className="flex gap-2 text-[11px] text-stone-500">
              <span>P: <strong className="text-emerald-700">{currentPlan.meals.breakfast.protein}g</strong></span>
              <span>C: <strong className="text-amber-700">{currentPlan.meals.breakfast.carbs}g</strong></span>
              <span>G: <strong className="text-stone-700">{currentPlan.meals.breakfast.fat}g</strong></span>
            </div>

            <button
              onClick={() => handleLogMeal('breakfast', 'desayuno')}
              disabled={loggedItemsState[`${selectedDayType}-breakfast`]}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                loggedItemsState[`${selectedDayType}-breakfast`]
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-700'
              }`}
            >
              {loggedItemsState[`${selectedDayType}-breakfast`] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Añadido</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir a mi comida</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 2. COMIDA */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center">
                <Sun className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Comida
              </span>
            </div>
            <span className="text-xs font-bold text-[#2D5A43]">
              ≈ {currentPlan.meals.lunch.calories} kcal
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#181C1A] pt-1">
            {currentPlan.meals.lunch.name}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            {currentPlan.meals.lunch.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <div className="flex gap-2 text-[11px] text-stone-500">
              <span>P: <strong className="text-emerald-700">{currentPlan.meals.lunch.protein}g</strong></span>
              <span>C: <strong className="text-amber-700">{currentPlan.meals.lunch.carbs}g</strong></span>
              <span>G: <strong className="text-stone-700">{currentPlan.meals.lunch.fat}g</strong></span>
            </div>

            <button
              onClick={() => handleLogMeal('lunch', 'comida')}
              disabled={loggedItemsState[`${selectedDayType}-lunch`]}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                loggedItemsState[`${selectedDayType}-lunch`]
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-700'
              }`}
            >
              {loggedItemsState[`${selectedDayType}-lunch`] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Añadido</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir a mi comida</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3. CENA */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Moon className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Cena
              </span>
            </div>
            <span className="text-xs font-bold text-[#2D5A43]">
              ≈ {currentPlan.meals.dinner.calories} kcal
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#181C1A] pt-1">
            {currentPlan.meals.dinner.name}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            {currentPlan.meals.dinner.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <div className="flex gap-2 text-[11px] text-stone-500">
              <span>P: <strong className="text-emerald-700">{currentPlan.meals.dinner.protein}g</strong></span>
              <span>C: <strong className="text-amber-700">{currentPlan.meals.dinner.carbs}g</strong></span>
              <span>G: <strong className="text-stone-700">{currentPlan.meals.dinner.fat}g</strong></span>
            </div>

            <button
              onClick={() => handleLogMeal('dinner', 'cena')}
              disabled={loggedItemsState[`${selectedDayType}-dinner`]}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                loggedItemsState[`${selectedDayType}-dinner`]
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-700'
              }`}
            >
              {loggedItemsState[`${selectedDayType}-dinner`] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Añadido</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir a mi comida</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4. SNACKS */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Apple className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Snacks
              </span>
            </div>
            <span className="text-xs font-bold text-[#2D5A43]">
              ≈ {currentPlan.meals.snacks.calories} kcal
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#181C1A] pt-1">
            {currentPlan.meals.snacks.name}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            {currentPlan.meals.snacks.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <div className="flex gap-2 text-[11px] text-stone-500">
              <span>P: <strong className="text-emerald-700">{currentPlan.meals.snacks.protein}g</strong></span>
              <span>C: <strong className="text-amber-700">{currentPlan.meals.snacks.carbs}g</strong></span>
              <span>G: <strong className="text-stone-700">{currentPlan.meals.snacks.fat}g</strong></span>
            </div>

            <button
              onClick={() => handleLogMeal('snacks', 'snacks')}
              disabled={loggedItemsState[`${selectedDayType}-snacks`]}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                loggedItemsState[`${selectedDayType}-snacks`]
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-700'
              }`}
            >
              {loggedItemsState[`${selectedDayType}-snacks`] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Añadido</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir a mi comida</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ENTRENAMIENTO section requested in prompt */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
          Entrenamiento sugerido
        </div>
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#181C1A]">
                  {currentPlan.workout.title}
                </h3>
                <span className="text-xs text-stone-500">
                  {currentPlan.workout.durationMin} minutos • Intensidad {currentPlan.workout.intensity}
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#2D5A43]">
              ≈ {currentPlan.workout.estimatedBurn} kcal
            </span>
          </div>

          <div className="space-y-1.5 bg-stone-50 p-3 rounded-2xl">
            <span className="text-[11px] font-bold text-stone-600 block">Ejercicios principales:</span>
            {currentPlan.workout.exercises.map((ex, i) => (
              <div key={i} className="text-xs text-stone-700 flex items-start gap-1.5">
                <span className="text-[#2D5A43] font-bold">•</span>
                <span>{ex}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-stone-500 italic">
            💡 Consejo técnico: {currentPlan.workout.advice}
          </p>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              onClick={() => setActiveScreen('entrenador')}
              className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-[#181D1A] hover:bg-[#25322A] text-white flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Entrenador 1 a 1 (Modelo 3D)</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 text-emerald-400" />
            </button>

            <button
              onClick={handleLogWorkout}
              disabled={loggedItemsState[`${selectedDayType}-workout`]}
              className={`py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                loggedItemsState[`${selectedDayType}-workout`]
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {loggedItemsState[`${selectedDayType}-workout`] ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Completado</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Marcar completado</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ACTIVIDAD (Pasos) section requested in prompt */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
          Actividad Diaria recomendada
        </div>
        <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-stone-100 text-[#2D5A43] flex items-center justify-center">
              <Footprints className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#181C1A]">
                Meta de {currentPlan.activity.targetSteps.toLocaleString('es-ES')} pasos
              </h4>
              <p className="text-xs text-stone-500 mt-0.5 max-w-xs">
                {currentPlan.activity.recommendation}
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
