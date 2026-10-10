import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Dumbbell, 
  Flame, 
  Zap, 
  Scale, 
  Activity, 
  Heart, 
  CheckCircle2, 
  Building2, 
  Home, 
  Shuffle, 
  Target
} from 'lucide-react';
import { Goal, UserFitnessLevel, WorkoutPreference, WorkoutLocation } from '../types';
import { SUPPORT_EMAIL } from '../config/appConfig';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding, setActiveScreen } = useVitalia();

  // Step 0: Welcome
  // Step 1: Name
  // Step 2: Goal
  // Step 3: Level
  // Step 4: Days per week
  // Step 5: Weight
  // Step 6: Height
  // Step 7: Workout Preference
  // Step 8: Workout Location
  // Step 9: Summary & Plan Reveal
  const [step, setStep] = useState<number>(0);

  // Form State
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<Goal>('lose_fat');
  const [fitnessLevel, setFitnessLevel] = useState<UserFitnessLevel>('Principiante');
  const [trainingDays, setTrainingDays] = useState<number>(4);
  const [weight, setWeight] = useState<string>('72');
  const [height, setHeight] = useState<string>('175');
  const [workoutPreference, setWorkoutPreference] = useState<WorkoutPreference>('mixto');
  const [workoutLocation, setWorkoutLocation] = useState<WorkoutLocation>('gym');

  const [errorMsg, setErrorMsg] = useState('');

  const nextStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!name.trim()) {
        setErrorMsg('Por favor, escribe tu nombre para continuar.');
        return;
      }
    } else if (step === 5) {
      const w = parseFloat(weight);
      if (isNaN(w) || w < 30 || w > 250) {
        setErrorMsg('Introduce un peso válido entre 30 y 250 kg.');
        return;
      }
    } else if (step === 6) {
      const h = parseInt(height, 10);
      if (isNaN(h) || h < 110 || h > 240) {
        setErrorMsg('Introduce una altura válida entre 110 y 240 cm.');
        return;
      }
    }
    setStep((s) => s + 1);
  };

  const prevStep = () => {
    setErrorMsg('');
    setStep((s) => Math.max(0, s - 1));
  };

  const handleFinish = () => {
    const finalWeight = parseFloat(weight) || 70;
    const finalHeight = parseInt(height, 10) || 175;

    completeOnboarding({
      name: name.trim(),
      goal,
      fitnessLevel,
      trainingDaysPerWeek: trainingDays,
      weight: finalWeight,
      height: finalHeight,
      workoutPreference,
      workoutLocation,
    });
  };

  // Preview calculations for Step 9
  const numWeight = parseFloat(weight) || 70;
  const numHeight = parseInt(height, 10) || 175;
  const baseBMR = Math.round(10 * numWeight + 6.25 * numHeight - 5 * 28 + 5);
  const baseTDEE = Math.round(baseBMR * 1.45);
  let targetKcal = baseTDEE;
  if (goal === 'lose_fat') targetKcal = Math.round(baseTDEE * 0.8);
  else if (goal === 'gain_muscle') targetKcal = Math.round(baseTDEE * 1.12);
  else if (goal === 'fitness') targetKcal = Math.round(baseTDEE * 0.95);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E2321] flex flex-col justify-between selection:bg-[#2D5A43] selection:text-white px-4 py-6 sm:py-8">
      {/* Top Header / Progress Indicator */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-safe">
        {step > 0 && step < 9 ? (
          <button
            onClick={prevStep}
            className="p-2 -ml-2 text-stone-500 hover:text-stone-900 rounded-xl transition flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Atrás</span>
          </button>
        ) : (
          <div className="w-16" />
        )}

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#1E3A2F] text-emerald-300 font-black text-xs flex items-center justify-center shadow-xs">
            V
          </div>
          <span className="font-heading font-black tracking-wider text-sm text-[#181C1A]">VITALIA</span>
        </div>

        {step > 0 && step < 9 ? (
          <span className="text-xs font-bold text-stone-400">
            {step} / 8
          </span>
        ) : (
          <div className="w-16" />
        )}
      </div>

      {/* Main Card Content */}
      <div className="max-w-md w-full mx-auto my-auto py-6">
        {/* ================= STEP 0: WELCOME ================= */}
        {step === 0 && (
          <div className="text-center space-y-8 animate-in fade-in duration-300">
            {/* Emblem / Badge */}
            <div className="relative inline-block mx-auto">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#142820] via-[#1E3A2F] to-[#2D5A43] flex items-center justify-center text-white shadow-xl shadow-emerald-950/15 border border-emerald-800/40">
                <span className="text-5xl font-black font-heading tracking-tighter text-emerald-300">V</span>
              </div>
              <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-[#142820] flex items-center justify-center shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>

            {/* Title & Subtitle requested */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl font-black font-heading tracking-tight text-[#181C1A]">
                VITALIA
              </h1>
              <p className="text-base sm:text-lg font-medium text-stone-600 max-w-xs mx-auto leading-relaxed">
                "Tu entrenamiento. Tu alimentación. Tu progreso."
              </p>
            </div>

            {/* 3 Pillars highlight */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 text-left">
              <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-1">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#2D5A43] flex items-center justify-center font-bold text-xs">
                  🏋️
                </div>
                <div className="text-xs font-bold text-stone-900 leading-tight">Entrenamiento</div>
                <div className="text-[10px] text-stone-500">1 a 1 adaptado</div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-1">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#2D5A43] flex items-center justify-center font-bold text-xs">
                  🥗
                </div>
                <div className="text-xs font-bold text-stone-900 leading-tight">Alimentación</div>
                <div className="text-[10px] text-stone-500">Kcal y macros reales</div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-1">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#2D5A43] flex items-center justify-center font-bold text-xs">
                  📈
                </div>
                <div className="text-xs font-bold text-stone-900 leading-tight">Progreso</div>
                <div className="text-[10px] text-stone-500">Gamificación y XP</div>
              </div>
            </div>

            {/* Button EMPEZAR requested in prompt */}
            <div className="pt-4 space-y-3">
              <button
                onClick={() => setStep(1)}
                className="w-full py-4 px-6 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-heading font-black text-base sm:text-lg tracking-wider uppercase shadow-md transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>EMPEZAR</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {/* Legal public links */}
              <div className="text-center text-[11px] text-stone-500 leading-relaxed">
                Al empezar, aceptas los{' '}
                <button
                  type="button"
                  onClick={() => setActiveScreen('terms')}
                  className="font-bold text-[#1E3A2F] underline hover:text-[#2D5A43] cursor-pointer"
                >
                  Términos del Servicio (/terms)
                </button>{' '}
                y la{' '}
                <button
                  type="button"
                  onClick={() => setActiveScreen('privacy')}
                  className="font-bold text-[#1E3A2F] underline hover:text-[#2D5A43] cursor-pointer"
                >
                  Política de Privacidad (/privacy)
                </button>.
                <div className="text-[10px] text-stone-400 mt-1">
                  Contacto de ayuda: <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#2D5A43] underline font-medium">{SUPPORT_EMAIL}</a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 1: NAME ================= */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 1 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cómo te llamas?
              </h2>
              <p className="text-sm text-stone-500">
                Personalizaremos tu experiencia, tus planes y tu entrenador virtual.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-600 block mb-2">
                Tu nombre o apodo
              </label>
              <input
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') nextStep();
                }}
                placeholder="Escribe tu nombre"
                className="w-full px-4 py-3.5 bg-white border border-stone-300 rounded-2xl text-base font-semibold text-[#181C1A] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#2D5A43] shadow-xs"
              />
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 2: GOAL ================= */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 2 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cuál es tu objetivo?
              </h2>
              <p className="text-sm text-stone-500">
                Ajustará tu balance calórico y la selección de entrenamientos.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'gain_muscle' as Goal, title: 'Ganar músculo', icon: '💪', desc: 'Superávit limpio y estímulo de hipertrofia' },
                { id: 'lose_fat' as Goal, title: 'Perder grasa', icon: '🔥', desc: 'Déficit calórico con alta saciedad proteica' },
                { id: 'fitness' as Goal, title: 'Mejorar condición física', icon: '⚡', desc: 'Energía diaria, resistencia y tono muscular' },
                { id: 'maintain' as Goal, title: 'Mantenerme', icon: '⚖️', desc: 'Equilibrio metabólico y salud a largo plazo' },
              ].map((item) => {
                const isSelected = goal === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setGoal(item.id);
                      setStep(3);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 border-[#2D5A43] shadow-xs'
                        : 'bg-white border-stone-200/90 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <strong className="text-sm font-bold text-stone-900 block">{item.title}</strong>
                        <span className="text-xs text-stone-500">{item.desc}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 3: LEVEL ================= */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 3 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cuál es tu nivel?
              </h2>
              <p className="text-sm text-stone-500">
                Adaptaremos las series, descansos y volumen de tus rutinas.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'Principiante' as UserFitnessLevel, title: 'Principiante', desc: 'Empezando desde cero o retomando tras un parón.' },
                { id: 'Intermedio' as UserFitnessLevel, title: 'Intermedio', desc: 'Entreno regularmente y conozco la técnica básica.' },
                { id: 'Avanzado' as UserFitnessLevel, title: 'Avanzado', desc: 'Años entrenando con progresión constante de cargas.' },
              ].map((item) => {
                const isSelected = fitnessLevel === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setFitnessLevel(item.id);
                      setStep(4);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 border-[#2D5A43] shadow-xs'
                        : 'bg-white border-stone-200/90 hover:border-stone-300'
                    }`}
                  >
                    <div>
                      <strong className="text-sm font-bold text-stone-900 block">{item.title}</strong>
                      <span className="text-xs text-stone-500">{item.desc}</span>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 4: DAYS PER WEEK ================= */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 4 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cuántos días entrenas por semana?
              </h2>
              <p className="text-sm text-stone-500">
                Organizaremos tu descanso activo y distribución semanal.
              </p>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pt-2">
              {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                const isSelected = trainingDays === num;
                return (
                  <button
                    key={num}
                    onClick={() => setTrainingDays(num)}
                    className={`py-4 rounded-2xl font-black font-heading text-lg transition flex flex-col items-center justify-center border cursor-pointer ${
                      isSelected
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F] shadow-sm scale-105'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <span>{num}</span>
                    <span className="text-[9px] uppercase font-bold tracking-tighter opacity-70">
                      {num === 1 ? 'día' : 'días'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs text-[#1E3A2F] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Recomendamos <strong>{trainingDays} días de entrenamiento</strong> y <strong>{7 - trainingDays} días de descanso o recuperación activa</strong>.
              </span>
            </div>

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 5: WEIGHT ================= */}
        {step === 5 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 5 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cuánto pesas?
              </h2>
              <p className="text-sm text-stone-500">
                Necesario para estimar con precisión tu tasa metabólica basal (TMB).
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col items-center">
              <div className="flex items-baseline gap-2">
                <input
                  type="number"
                  step="0.5"
                  autoFocus
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') nextStep();
                  }}
                  className="w-32 text-center text-4xl sm:text-5xl font-black font-heading text-[#181C1A] border-b-2 border-[#2D5A43] focus:outline-none"
                />
                <span className="text-xl font-bold text-stone-500">kg</span>
              </div>

              {/* Quick Steppers */}
              <div className="flex items-center gap-2 mt-5">
                {[-1, -0.5, +0.5, +1].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => {
                      const cur = parseFloat(weight) || 70;
                      setWeight((cur + delta).toFixed(1));
                    }}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 6: HEIGHT ================= */}
        {step === 6 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 6 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Cuánto mides?
              </h2>
              <p className="text-sm text-stone-500">
                Usado en la ecuación científica de Mifflin-St Jeor.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col items-center">
              <div className="flex items-baseline gap-2">
                <input
                  type="number"
                  autoFocus
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') nextStep();
                  }}
                  className="w-32 text-center text-4xl sm:text-5xl font-black font-heading text-[#181C1A] border-b-2 border-[#2D5A43] focus:outline-none"
                />
                <span className="text-xl font-bold text-stone-500">cm</span>
              </div>

              {/* Quick Steppers */}
              <div className="flex items-center gap-2 mt-5">
                {[-5, -1, +1, +5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => {
                      const cur = parseInt(height, 10) || 175;
                      setHeight(String(cur + delta));
                    }}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 7: WORKOUT PREFERENCE ================= */}
        {step === 7 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 7 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Qué tipo de entrenamiento prefieres?
              </h2>
              <p className="text-sm text-stone-500">
                Configura el enfoque de tu rutina semanal.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'fuerza' as WorkoutPreference, title: 'Fuerza', icon: Dumbbell, desc: 'Pesas, mancuernas, poleas y sobrecarga progresiva.' },
                { id: 'cardio' as WorkoutPreference, title: 'Cardio', icon: Activity, desc: 'Carrera, bicicleta, intervalos y resistencia metabólica.' },
                { id: 'mixto' as WorkoutPreference, title: 'Mixto', icon: Shuffle, desc: 'Equilibrio completo entre fuerza funcional y resistencia.' },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = workoutPreference === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setWorkoutPreference(item.id);
                      setStep(8);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 border-[#2D5A43] shadow-xs'
                        : 'bg-white border-stone-200/90 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-[#1E3A2F] text-emerald-300' : 'bg-stone-100 text-stone-600'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <strong className="text-sm font-bold text-stone-900 block">{item.title}</strong>
                        <span className="text-xs text-stone-500">{item.desc}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 8: WORKOUT LOCATION ================= */}
        {step === 8 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Paso 8 de 8
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
                ¿Dónde entrenas?
              </h2>
              <p className="text-sm text-stone-500">
                Seleccionaremos los ejercicios en base a tu equipamiento.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'gym' as WorkoutLocation, title: 'Gimnasio', icon: Building2, desc: 'Acceso a bancos, racks, barras y poleas.' },
                { id: 'casa' as WorkoutLocation, title: 'Casa', icon: Home, desc: 'Entrenamiento con peso corporal, mancuernas o esterilla.' },
                { id: 'ambos' as WorkoutLocation, title: 'Ambos', icon: Shuffle, desc: 'Combino días en el centro deportivo y sesiones en casa.' },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = workoutLocation === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setWorkoutLocation(item.id);
                      setStep(9);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/80 border-[#2D5A43] shadow-xs'
                        : 'bg-white border-stone-200/90 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-[#1E3A2F] text-emerald-300' : 'bg-stone-100 text-stone-600'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <strong className="text-sm font-bold text-stone-900 block">{item.title}</strong>
                        <span className="text-xs text-stone-500">{item.desc}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={nextStep}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Generar mi plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= STEP 9: PLAN GENERATED & CONFIRMATION ================= */}
        {step === 9 && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-[#1E3A2F] mx-auto flex items-center justify-center shadow-md">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                Perfil Completado
              </span>
              <h2 className="text-3xl font-black font-heading text-[#181C1A]">
                ¡Todo listo, {name}! 🎉
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Hemos configurado tu plan y tus objetivos metabólicos personalizados:
              </p>
            </div>

            {/* Calculations Card */}
            <div className="bg-white rounded-3xl p-5 border border-stone-200 text-left shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Objetivo diario
                  </span>
                  <div className="text-2xl font-black font-heading text-[#2D5A43]">
                    {targetKcal.toLocaleString('es-ES')} <span className="text-xs font-semibold text-stone-600">kcal / día</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Nivel inicial
                  </span>
                  <span className="text-xs font-extrabold text-stone-800 uppercase bg-stone-100 px-2.5 py-1 rounded-full">
                    Nivel 1 • {fitnessLevel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="text-[10px] text-stone-400 block">Proteínas</span>
                  <strong className="text-stone-900 font-bold">{Math.round(numWeight * 2.0)}g</strong>
                </div>
                <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="text-[10px] text-stone-400 block">Grasas</span>
                  <strong className="text-stone-900 font-bold">{Math.round((targetKcal * 0.27) / 9)}g</strong>
                </div>
                <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="text-[10px] text-stone-400 block">Carbos</span>
                  <strong className="text-stone-900 font-bold">{Math.round((targetKcal - (numWeight * 2.0 * 4 + targetKcal * 0.27)) / 4)}g</strong>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-[#1E3A2F] flex items-center gap-2.5">
                <Dumbbell className="w-4 h-4 text-[#2D5A43] shrink-0" />
                <span>
                  Rutina: <strong>{trainingDays} días a la semana</strong> en <strong>{workoutLocation === 'gym' ? 'Gimnasio' : workoutLocation === 'casa' ? 'Casa' : 'Gimnasio y Casa'}</strong>.
                </span>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full py-4 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-heading font-black text-base tracking-wider uppercase shadow-md transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>ENTRAR EN MI VITALIA</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom subtle note & public legal links */}
      <div className="max-w-md w-full mx-auto text-center pb-safe pt-2 space-y-2">
        <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-stone-500">
          <button
            type="button"
            onClick={() => setActiveScreen('privacy')}
            className="hover:text-[#2D5A43] underline cursor-pointer"
          >
            Política de Privacidad
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setActiveScreen('terms')}
            className="hover:text-[#2D5A43] underline cursor-pointer"
          >
            Términos de Servicio
          </button>
          <span>•</span>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="hover:text-[#2D5A43] underline cursor-pointer"
          >
            Contacto
          </a>
        </div>
        <p className="text-[10px] text-stone-400">
          Podrás modificar todos tus parámetros en cualquier momento desde tu Perfil.
        </p>
      </div>
    </div>
  );
};
