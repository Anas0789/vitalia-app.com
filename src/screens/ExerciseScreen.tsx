import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { ExerciseCategory, ExerciseIntensity } from '../types';
import { 
  Flame, 
  Plus, 
  Footprints, 
  Clock, 
  Trash2, 
  Dumbbell, 
  Activity, 
  Bike, 
  Waves, 
  HeartPulse, 
  Sparkles,
  TrendingUp,
  AlertCircle,
  Crown,
  ArrowRight,
  Play
} from 'lucide-react';

const CATEGORY_ICONS: Record<ExerciseCategory, any> = {
  caminar: Footprints,
  correr: Activity,
  ciclismo: Bike,
  pesas: Dumbbell,
  natacion: Waves,
  futbol: Activity,
  yoga: HeartPulse,
  otro: Sparkles,
};

export const ExerciseScreen: React.FC = () => {
  const {
    exerciseBurnedCalories,
    totalActivityBurn,
    dayLog,
    removeExerciseItem,
    setIsAddExerciseModalOpen,
    updateSteps,
    userProfile,
    setActiveScreen,
    isPro,
  } = useVitalia();

  const coachGender: 'male' | 'female' = userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male');
  const isFemaleCoach = coachGender === 'female';
  const coachName = isFemaleCoach ? 'Elena' : 'Alex';
  const coachImage = isFemaleCoach ? '/src/assets/images/coach_elena_hero_1791622064581.jpg' : '/src/assets/images/coach_alex_hero_1791588316905.jpg';

  const [quickStepsInput, setQuickStepsInput] = useState(dayLog.steps);
  const [showStepsEdit, setShowStepsEdit] = useState(false);

  const handleSaveSteps = (e: React.FormEvent) => {
    e.preventDefault();
    updateSteps(Number(quickStepsInput) || 0);
    setShowStepsEdit(false);
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
            Ejercicio y Actividad
          </h1>
          <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
            Monitorea tus entrenamientos, pasos y gasto calórico activo
          </p>
        </div>

        <button
          onClick={() => setIsAddExerciseModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#2D5A43] text-white text-xs font-semibold hover:bg-[#234735] transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>+ Añadir ejercicio</span>
        </button>
      </div>

      {/* MI ENTRENAMIENTO PRO — VITALIA COACH EN VIVO */}
      <div className="bg-gradient-to-r from-[#121915] via-[#1A251F] to-[#0A0F0D] rounded-3xl p-5 sm:p-6 text-white shadow-xl border border-[#00E599]/25 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#00E599]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 z-10 w-full sm:w-auto">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-[#00E599]/40 shrink-0 shadow-lg relative bg-black">
            <img
              src={coachImage}
              alt={`Coach ${coachName}`}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-[#00E599] ring-2 ring-black" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#00E599] bg-[#00E599]/15 px-2.5 py-0.5 rounded-full border border-[#00E599]/30">
                VITALIA COACH
              </span>
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 fill-amber-400" />
                Coach {coachName} {isPro ? 'PRO' : 'Demo'}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black font-heading text-white">
              Entrenamiento de hoy: PIERNA GUIADA
            </h3>
            <p className="text-xs text-stone-300 leading-snug">
              48 min • 6 ejercicios • +175 XP. Coach {coachName} te acompaña en cada serie con demostraciones técnicas reales y descansos.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveScreen('entrenador')}
          className="z-10 px-5 py-3.5 bg-[#00E599] hover:bg-[#00c985] text-black font-black text-xs rounded-2xl transition flex items-center gap-2 shadow-lg shrink-0 w-full sm:w-auto justify-center cursor-pointer active:scale-95"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>ENTRENAR CON {coachName.toUpperCase()}</span>
          <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
        </button>
      </div>

      {/* Main Card: Calorías gastadas hoy as requested */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/70 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center shrink-0">
            <Flame className="w-7 h-7 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
              Gasto activo registrado
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl sm:text-4xl font-black font-heading text-[#181C1A]">
                {exerciseBurnedCalories.toLocaleString('es-ES')}
              </span>
              <span className="text-sm font-semibold text-[#2D5A43]">kcal quemadas</span>
            </div>
            <span className="text-xs text-stone-500 mt-1 block">
              {dayLog.exercises.length} {dayLog.exercises.length === 1 ? 'sesión realizada' : 'sesiones realizadas'} hoy
            </span>
          </div>
        </div>

        {/* NEAT Pasos extra indicator */}
        <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-100 text-xs text-right sm:max-w-xs w-full sm:w-auto">
          <span className="text-stone-500 block">Actividad no deportiva (NEAT):</span>
          <span className="font-bold text-stone-800 text-sm">
            +{Math.round(dayLog.steps * 0.04)} kcal
          </span>
          <span className="text-[11px] text-stone-400 block mt-0.5">
            por {dayLog.steps.toLocaleString('es-ES')} pasos recorridos
          </span>
        </div>
      </div>

      {/* Quick Launch Categories requested in prompt */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-heading text-[#181C1A]">
            Registrar nueva actividad
          </h3>
          <span className="text-xs text-[#2D5A43] font-semibold">Cálculo MET instantáneo</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {[
            { id: 'caminar' as const, label: 'Caminar', icon: Footprints },
            { id: 'correr' as const, label: 'Correr', icon: Activity },
            { id: 'ciclismo' as const, label: 'Ciclismo', icon: Bike },
            { id: 'pesas' as const, label: 'Pesas', icon: Dumbbell },
            { id: 'natacion' as const, label: 'Natación', icon: Waves },
            { id: 'futbol' as const, label: 'Fútbol', icon: Activity },
            { id: 'yoga' as const, label: 'Yoga', icon: HeartPulse },
            { id: 'otro' as const, label: 'Otro', icon: Sparkles },
          ].map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setIsAddExerciseModalOpen(true)}
                className="p-3 rounded-2xl bg-stone-50 hover:bg-[#E8F0EB] hover:text-[#2D5A43] border border-stone-200/60 transition flex flex-col items-center justify-center text-center group"
              >
                <Icon className="w-5 h-5 text-stone-600 group-hover:text-[#2D5A43] mb-1.5 transition" />
                <span className="text-xs font-semibold text-stone-800 group-hover:text-[#2D5A43]">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Steps Card with edit possibility */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Footprints className="w-5 h-5 text-[#2D5A43]" />
            <h3 className="text-sm font-bold font-heading text-[#181C1A]">
              Podómetro y Pasos de hoy
            </h3>
          </div>
          <button
            onClick={() => setShowStepsEdit(!showStepsEdit)}
            className="text-xs text-[#2D5A43] font-semibold underline"
          >
            {showStepsEdit ? 'Cancelar' : 'Modificar pasos'}
          </button>
        </div>

        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
              {dayLog.steps.toLocaleString('es-ES')}
            </span>
            <span className="text-xs text-stone-500 ml-1">/ {userProfile.targetSteps.toLocaleString('es-ES')} meta</span>
          </div>
          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
            {Math.round((dayLog.steps / userProfile.targetSteps) * 100)}% de tu objetivo
          </span>
        </div>

        <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2D5A43] rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, (dayLog.steps / userProfile.targetSteps) * 100)}%` }}
          />
        </div>

        {showStepsEdit && (
          <form onSubmit={handleSaveSteps} className="pt-2 flex items-center gap-2">
            <input
              type="number"
              value={quickStepsInput}
              onChange={(e) => setQuickStepsInput(Number(e.target.value))}
              placeholder="Número de pasos"
              className="flex-1 px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-[#2D5A43] text-white text-xs font-semibold rounded-xl"
            >
              Guardar pasos
            </button>
          </form>
        )}
      </div>

      {/* Historial de ejercicios realizados as requested */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            Historial de ejercicios de hoy
          </div>
          <span className="text-xs text-stone-400">
            {dayLog.exercises.length} registros
          </span>
        </div>

        {dayLog.exercises.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-stone-200/70 text-center space-y-3">
            <Activity className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-xs text-stone-500">
              No tienes actividades deportivas registradas hoy.
            </p>
            <button
              onClick={() => setIsAddExerciseModalOpen(true)}
              className="text-xs font-bold text-[#2D5A43] bg-[#E8F0EB] px-3.5 py-2 rounded-xl hover:bg-[#dbe7df] transition"
            >
              + Registrar entrenamiento
            </button>
          </div>
        ) : (
          dayLog.exercises.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] || Activity;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-stone-200/70 shadow-xs flex items-center justify-between group hover:border-[#2D5A43]/40 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#181C1A]">{item.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                      <span>{item.durationMinutes} minutos</span>
                      <span>•</span>
                      <span className="capitalize font-medium text-stone-700">Intensidad {item.intensity}</span>
                      <span>•</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-bold font-heading text-[#2D5A43]">
                      ≈ {item.caloriesBurned}
                    </span>
                    <span className="text-xs text-stone-500 ml-1">kcal</span>
                  </div>

                  <button
                    onClick={() => removeExerciseItem(item.id)}
                    className="p-1.5 text-stone-300 hover:text-rose-600 transition"
                    title="Eliminar sesión"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Exercise guidance notice */}
      <div className="p-4 bg-stone-100/70 rounded-2xl border border-stone-200 flex items-start gap-2 text-xs text-stone-500">
        <AlertCircle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
        <p>
          El gasto calórico es una estimación metabólica ajustada por tu peso ({userProfile.weight} kg) mediante coeficientes MET estándar.
        </p>
      </div>

    </div>
  );
};
