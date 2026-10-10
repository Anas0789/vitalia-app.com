import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { ExerciseCategory, ExerciseIntensity } from '../types';
import { calculateExerciseCalories } from '../utils/nutritionCalculations';
import { 
  X, 
  Flame, 
  Activity, 
  Clock, 
  Dumbbell, 
  Footprints, 
  Bike, 
  Waves, 
  HeartPulse, 
  Sparkles,
  Check
} from 'lucide-react';

interface CategoryOption {
  id: ExerciseCategory;
  name: string;
  icon: any;
  defaultTitle: string;
}

const CATEGORIES: CategoryOption[] = [
  { id: 'caminar', name: 'Caminar', icon: Footprints, defaultTitle: 'Caminata activa' },
  { id: 'correr', name: 'Correr', icon: Activity, defaultTitle: 'Carrera continua' },
  { id: 'ciclismo', name: 'Ciclismo', icon: Bike, defaultTitle: 'Sesión de ciclismo' },
  { id: 'pesas', name: 'Pesas', icon: Dumbbell, defaultTitle: 'Entrenamiento de fuerza' },
  { id: 'natacion', name: 'Natación', icon: Waves, defaultTitle: 'Natación estilos' },
  { id: 'futbol', name: 'Fútbol', icon: Activity, defaultTitle: 'Partido de fútbol' },
  { id: 'yoga', name: 'Yoga', icon: HeartPulse, defaultTitle: 'Práctica de yoga / estiramientos' },
  { id: 'otro', name: 'Otro', icon: Sparkles, defaultTitle: 'Actividad deportiva' },
];

export const AddExerciseModal: React.FC = () => {
  const {
    isAddExerciseModalOpen,
    setIsAddExerciseModalOpen,
    addExerciseItem,
    userProfile,
  } = useVitalia();

  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory>('caminar');
  const [customTitle, setCustomTitle] = useState('Caminata activa');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [intensity, setIntensity] = useState<ExerciseIntensity>('moderada');
  const [userWeight, setUserWeight] = useState(userProfile.weight || 70);
  const [notes, setNotes] = useState('');

  if (!isAddExerciseModalOpen) return null;

  // Real-time scientific MET calculation
  const estimatedCalories = calculateExerciseCalories(
    selectedCategory,
    durationMinutes,
    intensity,
    userWeight
  );

  const handleCategorySelect = (cat: ExerciseCategory) => {
    setSelectedCategory(cat);
    const catData = CATEGORIES.find((c) => c.id === cat);
    if (catData) {
      setCustomTitle(catData.defaultTitle);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExerciseItem({
      category: selectedCategory,
      title: customTitle.trim() || 'Actividad física',
      durationMinutes: Number(durationMinutes) || 30,
      intensity,
      caloriesBurned: estimatedCalories,
      userWeightKg: Number(userWeight) || userProfile.weight,
      notes: notes.trim() || undefined,
    });
    setIsAddExerciseModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] shadow-2xl max-h-[92vh] flex flex-col border border-stone-200/70 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 pb-3 border-b border-stone-200/60 bg-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-heading text-[#181C1A]">Registrar ejercicio</h2>
            <p className="text-xs text-[#5D6B63]">Selecciona tu actividad y calcula el gasto calórico</p>
          </div>
          <button
            onClick={() => setIsAddExerciseModalOpen(false)}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          
          {/* Categories Grid */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block">
              1. Selecciona el tipo de actividad
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition text-center ${
                      isSelected
                        ? 'bg-[#2D5A43] text-white border-[#2D5A43] shadow-xs'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1.5" />
                    <span className="text-[11px] font-semibold leading-tight">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Activity Title */}
          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">
              Nombre de la sesión
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
              placeholder="Ej. Caminata por el parque"
            />
          </div>

          {/* Duration & User Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 flex items-center gap-1 mb-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                <span>Duración (min)</span>
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="5"
                  max="360"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40 font-semibold text-stone-800"
                />
              </div>
              <div className="flex gap-1 mt-1.5">
                {[30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className="text-[10px] py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 font-medium"
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-600 flex items-center gap-1 mb-1">
                <span>Tu peso (kg)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="35"
                max="250"
                value={userWeight}
                onChange={(e) => setUserWeight(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40 font-semibold text-stone-800"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">Ajusta la precisión de la estimación MET</span>
            </div>
          </div>

          {/* Intensity selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block">
              Intensidad del esfuerzo
            </label>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-stone-100/80 rounded-xl">
              {(['baja', 'moderada', 'alta', 'maxima'] as ExerciseIntensity[]).map((int) => (
                <button
                  key={int}
                  type="button"
                  onClick={() => setIntensity(int)}
                  className={`py-2 px-1 rounded-lg text-xs font-semibold capitalize transition ${
                    intensity === int
                      ? 'bg-white text-[#2D5A43] shadow-xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {int}
                </button>
              ))}
            </div>
          </div>

          {/* Estimated Calories Box requested in prompt */}
          <div className="p-4 bg-emerald-50/70 border border-emerald-200/70 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2D5A43] text-white flex items-center justify-center">
                <Flame className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <span className="text-xs text-stone-500 block">Gasto calórico estimado:</span>
                <span className="text-lg font-bold text-[#181C1A]">
                  {CATEGORIES.find((c) => c.id === selectedCategory)?.name} • {durationMinutes} min
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-[#2D5A43]">
                ≈ {estimatedCalories}
              </span>
              <span className="text-xs text-[#2D5A43] font-semibold block">kcal gastadas</span>
            </div>
          </div>

          {/* Save button */}
          <button
            type="submit"
            className="w-full py-3 bg-[#2D5A43] text-white rounded-2xl text-sm font-semibold hover:bg-[#234735] transition shadow-xs flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Guardar en mi registro de hoy</span>
          </button>
        </form>
      </div>
    </div>
  );
};
