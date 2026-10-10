import React, { useState } from 'react';
import { ExerciseDefinition } from '../types';
import { Fitness3DViewer } from './Fitness3DViewer';
import { AnimatedExerciseDemonstrator } from './AnimatedExerciseDemonstrator';
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Dumbbell, 
  Sparkles, 
  Flame, 
  ShieldAlert, 
  Clock, 
  Repeat, 
  Layers, 
  Award,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Eye
} from 'lucide-react';

interface Props {
  exercise: ExerciseDefinition | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ExerciseTechniqueModal: React.FC<Props> = ({ exercise, isOpen, onClose }) => {
  const [viewMode, setViewMode] = useState<'coach' | 'biomechanical'>('coach');
  const [isMistakesExpanded, setIsMistakesExpanded] = useState(false);

  if (!isOpen || !exercise) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#0B110E] text-white w-full max-w-xl rounded-t-[36px] sm:rounded-[36px] shadow-2xl max-h-[94vh] flex flex-col border border-white/10 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 pb-3 border-b border-white/10 bg-[#121915] flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#00E599]/15 text-[#00E599] border border-[#00E599]/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#00E599]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#00E599] bg-[#00E599]/10 px-2.5 py-0.5 rounded-full inline-block font-heading">
                TÉCNICA GUIADA • VITALIA COACH
              </span>
              <h3 className="text-base sm:text-lg font-black font-heading text-white">
                {exercise.name}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Switcher Tabs: Coach Alex vs Biomechanical Wireframe */}
        <div className="px-4 sm:px-6 pt-3 pb-1 flex items-center gap-2 bg-[#121915]/60 border-b border-white/5">
          <button
            type="button"
            onClick={() => setViewMode('coach')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
              viewMode === 'coach'
                ? 'bg-[#00E599] text-black shadow-md'
                : 'bg-white/5 text-stone-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Demostración con Coach Alex</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('biomechanical')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'biomechanical'
                ? 'bg-[#00F0FF] text-black shadow-md'
                : 'bg-white/5 text-stone-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Esqueleto 3D</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {/* Main Visual: Coach Alex Demo OR Optional Wireframe */}
          {viewMode === 'coach' ? (
            <div className="w-full">
              <AnimatedExerciseDemonstrator exercise={exercise} />
            </div>
          ) : (
            <div className="w-full space-y-2">
              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-stone-300 flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
                <span>Vista técnica biomecánica articular y ángulos óseos.</span>
              </div>
              <Fitness3DViewer
                animationType={exercise.animationType || exercise.id}
                exerciseName={exercise.name}
                primaryMuscles={exercise.primaryMuscles}
                secondaryMuscles={exercise.secondaryMuscles}
                equipmentName={exercise.equipment}
                height={320}
                showControls={true}
                interactive={true}
              />
            </div>
          )}

          {/* 2. FICHA DEL EJERCICIO (Section 9 metrics) */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <h4 className="text-sm font-black font-heading text-[#181C1A] uppercase tracking-wider">
                {exercise.name}
              </h4>
              <span className="text-xs font-bold text-stone-500 capitalize">
                {exercise.category}
              </span>
            </div>

            {/* Muscle highlight row */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-start justify-between">
                <span className="text-stone-500 font-semibold">Músculo principal:</span>
                <span className="font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 text-right">
                  {exercise.primaryMuscles.join(' · ')}
                </span>
              </div>

              {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
                <div className="flex items-start justify-between">
                  <span className="text-stone-500 font-medium">Secundarios:</span>
                  <span className="font-semibold text-stone-700 text-right">
                    {exercise.secondaryMuscles.join(' · ')}
                  </span>
                </div>
              )}
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-100 text-center">
              <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-100">
                <span className="text-[10px] text-stone-400 block font-bold uppercase">Equipo</span>
                <span className="text-xs font-black text-stone-800 mt-0.5 block truncate">
                  {exercise.equipment}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-100">
                <span className="text-[10px] text-stone-400 block font-bold uppercase">Dificultad</span>
                <span className="text-xs font-black text-stone-800 mt-0.5 block">
                  {exercise.difficulty}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-100">
                <span className="text-[10px] text-stone-400 block font-bold uppercase">Series × Reps</span>
                <span className="text-xs font-black text-[#2D5A43] mt-0.5 block">
                  {exercise.recommendedSets || 4} × {exercise.recommendedReps || 8}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-100">
                <span className="text-[10px] text-stone-400 block font-bold uppercase">Descanso</span>
                <span className="text-xs font-black text-amber-700 mt-0.5 block">
                  {exercise.recommendedRestSec || 90} s
                </span>
              </div>
            </div>
          </div>

          {/* 3. SECCIÓN 10: TÉCNICA — "CÓMO HACERLO" */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-[#2D5A43]">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h4 className="text-sm font-black font-heading text-[#181C1A] uppercase tracking-wider">
                CÓMO HACERLO
              </h4>
            </div>

            <div className="space-y-2.5 pt-1">
              {exercise.techniqueTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-stone-50 hover:bg-[#E8F0EB]/60 rounded-2xl border border-stone-200/70 text-xs text-stone-800 flex items-start gap-3 transition"
                >
                  <span className="w-5 h-5 rounded-full bg-[#2D5A43] text-white flex items-center justify-center font-black text-[11px] shrink-0 mt-0.5 shadow-xs">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. SECCIÓN DESPLEGABLE: "ERRORES IMPORTANTES A EVITAR" */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-3">
            <button
              type="button"
              onClick={() => setIsMistakesExpanded(!isMistakesExpanded)}
              className="w-full flex items-center justify-between text-left cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <h4 className="text-sm font-black font-heading text-[#181C1A] uppercase tracking-wider group-hover:text-rose-700 transition">
                  ERRORES IMPORTANTES A EVITAR
                </h4>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-stone-400 group-hover:text-stone-700">
                <span>{isMistakesExpanded ? 'Ocultar' : 'Ver errores'}</span>
                {isMistakesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {isMistakesExpanded && (
              <div className="space-y-2.5 pt-2 border-t border-stone-100 animate-in fade-in duration-200">
                {exercise.commonMistakes.map((mistake, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-rose-50/80 rounded-2xl border border-rose-200 text-xs text-rose-950 flex items-start gap-3"
                  >
                    <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                      ✕
                    </span>
                    <span className="leading-relaxed font-medium">{mistake}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-stone-200 text-center shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3 bg-[#2D5A43] text-white rounded-2xl text-xs sm:text-sm font-extrabold hover:bg-[#234735] transition shadow-xs"
          >
            Entendido, volver a la sesión
          </button>
        </div>

      </div>
    </div>
  );
};
