import React, { useState, useEffect } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { WorkoutRoutine, ActiveWorkoutExercise, PersonalRecord, ExerciseDefinition } from '../types';
import { EXERCISE_LIBRARY } from '../data/exerciseLibrary';
import { VitaliaCoach } from './VitaliaCoach';
import { ExerciseTechniqueModal } from './ExerciseTechniqueModal';
import { 
  X, 
  Check, 
  Clock, 
  Flame, 
  Dumbbell, 
  Trophy, 
  Award, 
  ArrowRight, 
  BookOpen, 
  Play, 
  FastForward, 
  RotateCcw,
  Sparkles,
  Plus,
  Minus,
  RefreshCw
} from 'lucide-react';

interface Props {
  routine: WorkoutRoutine;
  isOpen: boolean;
  onClose: () => void;
}

export const WorkoutPlayerModal: React.FC<Props> = ({ routine, isOpen, onClose }) => {
  const { 
    addExerciseItem, 
    addXp, 
    userAccount, 
    userProfile 
  } = useVitalia();

  // State
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [exercisesState, setExercisesState] = useState<ActiveWorkoutExercise[]>(routine.exercises);
  const [currentSetIndex, setCurrentSetIndex] = useState(0); // 0-indexed
  
  // Inputs for current set
  const [currentWeight, setCurrentWeight] = useState<number>(75);
  const [currentReps, setCurrentReps] = useState<number>(8);

  // Modals & Timers
  const [isTechniqueOpen, setIsTechniqueOpen] = useState(false);
  const [isSwapOpen, setIsSwapOpen] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(90);
  const [showSetCelebration, setShowSetCelebration] = useState(false);
  const [prCelebration, setPrCelebration] = useState<{
    exerciseName: string;
    prevWeight: number;
    newWeight: number;
    reps: number;
  } | null>(null);
  const [isWorkoutCompleted, setIsWorkoutCompleted] = useState(false);

  const currentExercise = exercisesState[currentExerciseIndex] || exercisesState[0];

  // Sync inputs when exercise changes
  useEffect(() => {
    if (currentExercise) {
      const activeSet = currentExercise.sets[currentSetIndex] || currentExercise.sets[0];
      if (activeSet) {
        setCurrentWeight(activeSet.weightKg || 50);
        setCurrentReps(activeSet.reps || currentExercise.targetReps || 10);
      }
    }
  }, [currentExerciseIndex, currentSetIndex, currentExercise]);

  // Rest Countdown Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isResting && restSecondsRemaining > 0) {
      timer = setInterval(() => {
        setRestSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isResting, restSecondsRemaining]);

  if (!isOpen) return null;

  const totalExercises = exercisesState.length;
  const currentSets = currentExercise.sets;
  const completedSetsCount = currentSets.filter((s) => s.completed).length;
  const isLastSetOfExercise = currentSetIndex === currentSets.length - 1;

  // Format timer MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Complete current set
  const handleCompleteSet = () => {
    const updatedSets = [...currentSets];
    const targetSet = updatedSets[currentSetIndex];
    if (!targetSet) return;

    // Check PR (e.g. if weight > 75 or previous max)
    const previousBestWeight = 75; // Demo baseline comparison
    const isNewPr = currentWeight > previousBestWeight;

    targetSet.weightKg = currentWeight;
    targetSet.reps = currentReps;
    targetSet.completed = true;
    targetSet.isPr = isNewPr;

    const updatedExercises = [...exercisesState];
    updatedExercises[currentExerciseIndex].sets = updatedSets;

    // Check if entire exercise is completed
    const allSetsDone = updatedSets.every((s) => s.completed);
    if (allSetsDone) {
      updatedExercises[currentExerciseIndex].completed = true;
    }
    setExercisesState(updatedExercises);

    // Microanimation +15 XP
    setShowSetCelebration(true);
    addXp(15);
    setTimeout(() => setShowSetCelebration(false), 1400);

    // Trigger PR animation if applicable
    if (isNewPr) {
      setPrCelebration({
        exerciseName: currentExercise.exercise.name,
        prevWeight: previousBestWeight,
        newWeight: currentWeight,
        reps: currentReps,
      });
      addXp(100); // PR bonus XP!
    }

    // If more sets remaining in this exercise, trigger rest timer
    if (!allSetsDone && currentSetIndex < currentSets.length - 1) {
      setCurrentSetIndex((prev) => prev + 1);
      setRestSecondsRemaining(currentExercise.restSeconds || 90);
      setIsResting(true);
    } else if (allSetsDone) {
      addXp(40); // Exercise completed bonus!
    }
  };

  const handleNextExercise = () => {
    setIsResting(false);
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setCurrentSetIndex(0);
    } else {
      // Finished all exercises in routine!
      handleFinishWorkout();
    }
  };

  const handleFinishWorkout = () => {
    setIsWorkoutCompleted(true);
    addXp(routine.xpReward || 175);
    // Automatically record exercise into user's daily log
    addExerciseItem({
      category: 'pesas',
      title: routine.title,
      durationMinutes: routine.estimatedMinutes || 48,
      intensity: 'alta',
      caloriesBurned: Math.round(routine.estimatedMinutes * 6.5),
      notes: `${totalExercises} ejercicios completados con seguimiento guiado PRO.`,
    });
  };

  const currentLevel = userAccount.level;
  const currentTotalXp = userAccount.xp;
  const nextLevelXp = currentLevel * 250;
  const xpNeeded = Math.max(0, nextLevelXp - currentTotalXp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-lg h-full sm:h-auto sm:max-h-[96vh] rounded-none sm:rounded-[36px] shadow-2xl flex flex-col border border-stone-200 overflow-hidden">
        
        {/* Workout Complete Screen */}
        {isWorkoutCompleted ? (
          <div className="p-6 sm:p-8 flex-1 overflow-y-auto flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95 duration-300">
            {/* Coach Celebrating */}
            <VitaliaCoach
              state="celebrating"
              size="md"
              showStatusPill={false}
              showSpeechBubble={true}
              speechBubbleText={`¡Enhorabuena, ${userProfile.name || 'Atleta'}! Has completado la sesión de ${routine.targetMuscle.toLowerCase()} con una disciplina ejemplar. Has sumado +${routine.xpReward} XP a tu progreso.`}
            />

            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-widest text-[#2D5A43] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                ENTRENAMIENTO COMPLETADO
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#181C1A] tracking-tight">
                {routine.targetMuscle.toUpperCase()}
              </h2>
              <p className="text-xs text-stone-500">
                {routine.estimatedMinutes} minutos • {totalExercises} ejercicios • 24 series
              </p>
            </div>

            {/* Badges Earned */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-sm text-xs">
              <div className="p-3 bg-white rounded-2xl border border-stone-200 text-center shadow-xs">
                <span className="text-xl block">💪</span>
                <span className="font-bold text-stone-800">Fuerza +1</span>
              </div>
              <div className="p-3 bg-white rounded-2xl border border-stone-200 text-center shadow-xs">
                <span className="text-xl block">🔥</span>
                <span className="font-bold text-stone-800">Constancia +1</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-center shadow-xs">
                <span className="text-xl block">🏆</span>
                <span className="font-bold text-[#2D5A43]">+{routine.xpReward} XP</span>
              </div>
            </div>

            {/* Level Bar requested in prompt */}
            <div className="w-full max-w-sm p-4 bg-white rounded-2xl border border-stone-200 space-y-2 text-left shadow-xs">
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-[#181C1A]">NIVEL {currentLevel}</span>
                <span className="font-bold text-amber-700">
                  {currentTotalXp} / {nextLevelXp} XP
                </span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${Math.min(100, (currentTotalXp / nextLevelXp) * 100)}%` }}
                />
              </div>
              <p className="text-[11px] text-stone-500">
                Te quedan {xpNeeded} XP para subir al siguiente nivel.
              </p>
            </div>

            {/* Return button */}
            <button
              onClick={onClose}
              className="w-full max-w-sm py-3.5 bg-[#2D5A43] text-white rounded-2xl text-sm font-bold hover:bg-[#234735] transition shadow-md"
            >
              VER MI PROGRESO
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-stone-200/80 bg-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-[#2D5A43] uppercase tracking-wider block font-heading">
                  EJERCICIO {currentExerciseIndex + 1} DE {totalExercises}
                </span>
                <h3 className="text-base sm:text-lg font-bold font-heading text-[#181C1A]">
                  {currentExercise.exercise.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTechniqueOpen(true)}
                  className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>VER TÉCNICA</span>
                </button>

                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
                  aria-label="Cerrar entrenamiento"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              
              {/* Vitalia Coach Guided Session Header */}
              <div className="bg-gradient-to-br from-white via-white to-[#F5F8F6] p-4.5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-3">
                <div className="flex items-center gap-4">
                  <div className="shrink-0">
                    <VitaliaCoach
                      state="workout"
                      size="sm"
                      showStatusPill={false}
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#2D5A43] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        COACH EN SESIÓN
                      </span>
                      <span className="text-[10px] text-stone-400 font-semibold">• Ejercicio {currentExerciseIndex + 1} de {totalExercises}</span>
                    </div>
                    <h3 className="text-base font-extrabold font-heading text-[#181C1A]">
                      {currentExercise.exercise.name}
                    </h3>
                    <p className="text-xs text-stone-600 leading-snug">
                      «Vamos con {currentExercise.exercise.name}. Serie {currentSetIndex + 1} de {currentSets.length}. Controla la fase excéntrica y mantén una carga con buena técnica.»
                    </p>
                  </div>
                </div>

                {/* Sub-actions: Ver técnica 3D, Cambiar ejercicio & Siguiente ejercicio */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsTechniqueOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#2D5A43] font-bold border border-emerald-200 transition cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Ver técnica</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSwapOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold border border-stone-200 transition cursor-pointer"
                      title="Sustituir ejercicio por máquina, mancuernas o peso corporal"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-stone-600" />
                      <span>Cambiar ejercicio</span>
                    </button>
                  </div>

                  {currentExerciseIndex < totalExercises - 1 ? (
                    <span className="text-[11px] text-stone-400 truncate max-w-[160px]">
                      Siguiente: <strong className="text-stone-700">{exercisesState[currentExerciseIndex + 1]?.exercise.name}</strong>
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-700 font-bold">¡Último ejercicio!</span>
                  )}
                </div>
              </div>

              {/* Muscles & Parameters specs requested in prompt */}
              <div className="p-3.5 bg-white rounded-2xl border border-stone-200/80 flex items-center justify-between text-xs shadow-xs">
                <div>
                  <span className="text-[10px] text-stone-400 block font-semibold uppercase">
                    Músculo principal:
                  </span>
                  <span className="font-bold text-[#181C1A]">
                    {currentExercise.exercise.primaryMuscles.join(' + ')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 block font-semibold uppercase">
                    Objetivo:
                  </span>
                  <span className="font-bold text-[#2D5A43]">
                    {currentExercise.targetSets} series × {currentExercise.targetReps} reps ({currentExercise.restSeconds}s desc.)
                  </span>
                </div>
              </div>

              {/* Sets status tracker pills (Serie 1/4, Serie 2/4...) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold px-1">
                  <span className="text-stone-600">Progreso de series</span>
                  <span className="text-[#2D5A43] font-bold">
                    Serie {Math.min(currentSets.length, currentSetIndex + 1)} de {currentSets.length}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {currentSets.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSetIndex(idx)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        s.completed
                          ? 'bg-[#E8F0EB] border-[#2D5A43] text-[#2D5A43] font-bold'
                          : currentSetIndex === idx
                          ? 'bg-white border-[#2D5A43] ring-2 ring-[#2D5A43]/20 font-bold'
                          : 'bg-white border-stone-200 text-stone-400 font-medium'
                      }`}
                    >
                      <span className="text-[10px] block">Serie {idx + 1}</span>
                      <span className="text-xs">
                        {s.completed ? '✓ Hecha' : `${s.weightKg}kg`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Inputs for current set: Peso & Reps */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs space-y-3">
                <span className="text-xs font-bold text-stone-700 block">
                  Registrar serie actual (Serie {currentSetIndex + 1}):
                </span>

                <div className="grid grid-cols-2 gap-3">
                  {/* Weight input */}
                  <div>
                    <label className="text-[11px] font-semibold text-stone-500 block mb-1">
                      Peso utilizado (kg)
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCurrentWeight((w) => Math.max(0, w - 2.5))}
                        className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        step="0.5"
                        value={currentWeight}
                        onChange={(e) => setCurrentWeight(Number(e.target.value))}
                        className="flex-1 py-1.5 px-2 bg-stone-50 border border-stone-200 rounded-lg text-center font-bold text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentWeight((w) => w + 2.5)}
                        className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Reps input */}
                  <div>
                    <label className="text-[11px] font-semibold text-stone-500 block mb-1">
                      Repeticiones realizadas
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCurrentReps((r) => Math.max(1, r - 1))}
                        className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        value={currentReps}
                        onChange={(e) => setCurrentReps(Number(e.target.value))}
                        className="flex-1 py-1.5 px-2 bg-stone-50 border border-stone-200 rounded-lg text-center font-bold text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentReps((r) => r + 1)}
                        className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Button: "COMPLETAR SERIE" */}
                <button
                  type="button"
                  onClick={handleCompleteSet}
                  className="w-full py-3 bg-[#2D5A43] hover:bg-[#234735] text-white rounded-2xl text-xs sm:text-sm font-bold transition shadow-xs flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>COMPLETAR SERIE</span>
                </button>
              </div>

              {/* Set completion microanimation banner */}
              {showSetCelebration && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-emerald-900 animate-in zoom-in-95 duration-200">
                  <span>✓ SERIE COMPLETADA</span>
                  <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">+15 XP</span>
                </div>
              )}

              {/* Next Exercise button when all sets of current exercise are done */}
              {currentExercise.completed && (
                <div className="p-4 bg-white rounded-2xl border-2 border-emerald-300 space-y-2 shadow-xs text-center animate-in fade-in">
                  <span className="text-xs font-bold text-emerald-900 block">
                    ✓ EJERCICIO COMPLETADO • +40 XP
                  </span>
                  <button
                    onClick={handleNextExercise}
                    className="w-full py-3 bg-[#181C1A] text-white rounded-2xl text-xs sm:text-sm font-bold hover:bg-stone-800 transition flex items-center justify-center gap-2"
                  >
                    <span>
                      {currentExerciseIndex < totalExercises - 1
                        ? 'SIGUIENTE EJERCICIO →'
                        : 'FINALIZAR ENTRENAMIENTO 🔥'}
                    </span>
                  </button>
                </div>
              )}

            </div>

            {/* REST TIMER OVERLAY as requested in prompt */}
            {isResting && (
              <div className="absolute inset-x-0 bottom-0 bg-[#181C1A] text-white p-5 rounded-t-3xl shadow-2xl border-t border-stone-800 space-y-3 animate-in slide-in-from-bottom-8 duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                      DESCANSO
                    </span>
                  </div>
                  <span className="text-2xl font-black font-heading text-white tracking-widest">
                    {formatTime(restSecondsRemaining)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRestSecondsRemaining((s) => Math.max(0, s - 30))}
                    className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-stone-300 transition"
                  >
                    -30 seg
                  </button>
                  <button
                    onClick={() => setRestSecondsRemaining((s) => s + 30)}
                    className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-stone-300 transition"
                  >
                    +30 seg
                  </button>
                  <button
                    onClick={() => setIsResting(false)}
                    className="flex-1 py-2 bg-[#2D5A43] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                  >
                    <span>Saltar</span>
                    <FastForward className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* PR CELEBRATION MODAL OVERLAY requested in prompt */}
        {prCelebration && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in zoom-in-95 duration-200">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 border border-stone-200 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center text-3xl animate-bounce">
                🏆
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                  NUEVO RÉCORD PERSONAL
                </span>
                <h3 className="text-lg font-bold font-heading text-[#181C1A] mt-1">
                  {prCelebration.exerciseName}
                </h3>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl text-xs space-y-1">
                <div className="text-stone-400">Anterior: {prCelebration.prevWeight} kg × {prCelebration.reps}</div>
                <div className="font-extrabold text-[#2D5A43] text-sm">
                  Nuevo: {prCelebration.newWeight} kg × {prCelebration.reps}
                </div>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full inline-block">
                +100 XP por superación
              </span>
              <button
                onClick={() => setPrCelebration(null)}
                className="w-full py-2.5 bg-[#2D5A43] text-white rounded-xl text-xs font-bold hover:bg-[#234735] transition"
              >
                ¡A por más! Continuar
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Technique sheet modal */}
      <ExerciseTechniqueModal
        exercise={currentExercise?.exercise || null}
        isOpen={isTechniqueOpen}
        onClose={() => setIsTechniqueOpen(false)}
      />

      {/* Exercise Swap Modal */}
      {isSwapOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-[#121915] text-white rounded-3xl p-5 max-w-md w-full border border-white/10 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#00E599] bg-[#00E599]/10 px-2.5 py-0.5 rounded-full border border-[#00E599]/20">
                  SUSTITUIR EJERCICIO
                </span>
                <h3 className="text-base font-bold font-heading text-white mt-1">
                  Alternativas para {currentExercise?.exercise.primaryMuscles.join(' / ')}
                </h3>
              </div>
              <button
                onClick={() => setIsSwapOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-400">
              Selecciona una variante con mancuernas, máquina guiada o peso corporal. Se mantendrán las series y tu progreso.
            </p>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 no-scrollbar">
              {EXERCISE_LIBRARY
                .filter((ex) => ex.id !== currentExercise?.exercise.id)
                .slice(0, 8)
                .map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => {
                      setExercisesState((prev) => {
                        const copy = [...prev];
                        copy[currentExerciseIndex] = {
                          ...copy[currentExerciseIndex],
                          exercise: ex,
                        };
                        return copy;
                      });
                      setIsSwapOpen(false);
                    }}
                    className="p-3 bg-black/40 hover:bg-[#00E599]/15 border border-white/10 hover:border-[#00E599]/50 rounded-2xl transition cursor-pointer flex items-center justify-between group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-[#00E599] transition">
                        {ex.name}
                      </h4>
                      <span className="text-[10px] text-stone-400">
                        {ex.primaryMuscles.join(' • ')} • {ex.equipment}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold text-[#00E599] bg-[#00E599]/10 px-2 py-1 rounded-lg border border-[#00E599]/20">
                      Elegir
                    </span>
                  </div>
                ))}
            </div>

            <button
              onClick={() => setIsSwapOpen(false)}
              className="w-full py-2.5 bg-white/10 hover:bg-white/15 text-stone-300 rounded-xl text-xs font-bold transition"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
