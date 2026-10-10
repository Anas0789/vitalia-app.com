import React, { useState } from 'react';
import { EXERCISE_LIBRARY } from '../data/exerciseLibrary';
import { ExerciseDefinition, MuscleGroup } from '../types';
import { MannequinAnimation } from './MannequinAnimation';
import { ExerciseTechniqueModal } from './ExerciseTechniqueModal';
import { 
  X, 
  Search, 
  Dumbbell, 
  Sparkles, 
  ChevronRight, 
  BookOpen, 
  Filter 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectExercise?: (exercise: ExerciseDefinition) => void;
}

export const ExerciseLibraryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectExercise,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MuscleGroup | 'todos'>('todos');
  const [inspectingExercise, setInspectingExercise] = useState<ExerciseDefinition | null>(null);
  const [isTechniqueOpen, setIsTechniqueOpen] = useState(false);

  if (!isOpen) return null;

  const categories: Array<{ id: MuscleGroup | 'todos'; label: string }> = [
    { id: 'todos', label: 'Todos' },
    { id: 'cuadriceps', label: 'Cuádriceps' },
    { id: 'pecho', label: 'Pecho' },
    { id: 'espalda', label: 'Espalda' },
    { id: 'hombros', label: 'Hombros' },
    { id: 'biceps', label: 'Bíceps' },
    { id: 'triceps', label: 'Tríceps' },
    { id: 'femorales', label: 'Femorales' },
    { id: 'gluteos', label: 'Glúteos' },
    { id: 'gemelos', label: 'Gemelos' },
    { id: 'core', label: 'Core' },
    { id: 'cardio', label: 'Cardio' },
  ];

  const filteredExercises = EXERCISE_LIBRARY.filter((ex) => {
    const matchesSearch =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.primaryMuscles.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ex.equipment.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedCategory !== 'todos' && ex.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-2xl rounded-t-[36px] sm:rounded-[36px] shadow-2xl h-[92vh] flex flex-col border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 pb-3 border-b border-stone-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block font-heading">
                Catálogo de Movimientos
              </span>
              <h3 className="text-lg font-bold font-heading text-[#181C1A]">
                Biblioteca de Ejercicios PRO
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Categories Bar */}
        <div className="p-4 bg-white border-b border-stone-100 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar por ejercicio, músculo o material..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === c.id
                    ? 'bg-[#2D5A43] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {inspectingExercise ? (
            /* Exercise Inspection View with Mannequin Animation */
            <div className="space-y-4 animate-in fade-in duration-200">
              <button
                onClick={() => setInspectingExercise(null)}
                className="text-xs font-bold text-[#2D5A43] hover:underline flex items-center gap-1"
              >
                ← Volver al listado
              </button>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black font-heading text-[#181C1A]">
                    {inspectingExercise.name}
                  </h3>
                  <span className="text-xs text-stone-500 capitalize">
                    Categoría: {inspectingExercise.category} • {inspectingExercise.equipment}
                  </span>
                </div>

                <button
                  onClick={() => setIsTechniqueOpen(true)}
                  className="px-3.5 py-2 bg-[#2D5A43] text-white rounded-xl text-xs font-bold hover:bg-[#234735] flex items-center gap-1.5 shadow-xs"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Ver Técnica Completa</span>
                </button>
              </div>

              {/* Mannequin Animation Component */}
              <MannequinAnimation
                animationType={inspectingExercise.animationType}
                exerciseName={inspectingExercise.name}
                primaryMuscles={inspectingExercise.primaryMuscles}
                secondaryMuscles={inspectingExercise.secondaryMuscles}
                equipmentName={inspectingExercise.equipment}
                height={320}
              />

              {/* Specs Grid */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 bg-white rounded-2xl border border-stone-200">
                  <span className="text-[10px] text-stone-400 block font-semibold">Series</span>
                  <strong className="text-stone-800 text-sm">{inspectingExercise.recommendedSets}</strong>
                </div>
                <div className="p-3 bg-white rounded-2xl border border-stone-200">
                  <span className="text-[10px] text-stone-400 block font-semibold">Reps</span>
                  <strong className="text-stone-800 text-sm">{inspectingExercise.recommendedReps}</strong>
                </div>
                <div className="p-3 bg-white rounded-2xl border border-stone-200">
                  <span className="text-[10px] text-stone-400 block font-semibold">Descanso</span>
                  <strong className="text-stone-800 text-sm">{inspectingExercise.recommendedRestSec}s</strong>
                </div>
              </div>

              {/* Substitutes if available */}
              {inspectingExercise.substitutes && inspectingExercise.substitutes.length > 0 && (
                <div className="p-3.5 bg-stone-100 rounded-2xl text-xs space-y-1.5">
                  <span className="font-bold text-stone-700 block">
                    Alternativas biomecánicas sugeridas:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectingExercise.substitutes.map((subId) => {
                      const subEx = EXERCISE_LIBRARY.find((e) => e.id === subId);
                      if (!subEx) return null;
                      return (
                        <button
                          key={subId}
                          onClick={() => setInspectingExercise(subEx)}
                          className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium text-[#2D5A43]"
                        >
                          {subEx.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Exercise Cards Grid */
            <div className="space-y-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
                {filteredExercises.length} ejercicios disponibles
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredExercises.map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => setInspectingExercise(ex)}
                    className="p-3.5 bg-white rounded-2xl border border-stone-200/80 hover:border-[#2D5A43]/50 transition cursor-pointer flex items-center justify-between group shadow-xs"
                  >
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#181C1A] group-hover:text-[#2D5A43] transition">
                        {ex.name}
                      </h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {ex.primaryMuscles.join(', ')} • <span className="font-medium text-stone-700">{ex.equipment}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-stone-400 group-hover:text-[#2D5A43] transition">
                      <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline text-emerald-700">
                        Ver 3D
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Technique Modal */}
      <ExerciseTechniqueModal
        exercise={inspectingExercise}
        isOpen={isTechniqueOpen}
        onClose={() => setIsTechniqueOpen(false)}
      />

    </div>
  );
};
