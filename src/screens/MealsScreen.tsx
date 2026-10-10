import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { MealType, FoodItem } from '../types';
import { 
  Plus, 
  Search, 
  Sparkles, 
  Camera, 
  Trash2, 
  AlertCircle, 
  Utensils, 
  Coffee, 
  Sun, 
  Moon, 
  Apple,
  ChevronDown
} from 'lucide-react';

export const MealsScreen: React.FC = () => {
  const {
    consumedCalories,
    remainingCalories,
    targetCalories,
    dayLog,
    removeFoodItem,
    openAddFoodModal,
  } = useVitalia();

  const [expandedSection, setExpandedSection] = useState<Record<MealType, boolean>>({
    desayuno: true,
    comida: true,
    cena: true,
    snacks: true,
  });

  const toggleSection = (meal: MealType) => {
    setExpandedSection((prev) => ({ ...prev, [meal]: !prev[meal] }));
  };

  const mealSections: Array<{
    type: MealType;
    title: string;
    icon: any;
    defaultTargetPercent: number;
  }> = [
    { type: 'desayuno', title: 'Desayuno', icon: Coffee, defaultTargetPercent: 0.25 },
    { type: 'comida', title: 'Comida', icon: Sun, defaultTargetPercent: 0.40 },
    { type: 'cena', title: 'Cena', icon: Moon, defaultTargetPercent: 0.25 },
    { type: 'snacks', title: 'Snacks y Otros', icon: Apple, defaultTargetPercent: 0.10 },
  ];

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title & Top Stats Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
          Alimentación
        </h1>
        <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
          Registra tus comidas y mantén el control de tus nutrientes
        </p>
      </div>

      {/* Target status bar requested in prompt */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
              Ingeridas
            </span>
            <span className="text-xl sm:text-2xl font-bold font-heading text-[#181C1A]">
              {consumedCalories.toLocaleString('es-ES')}
            </span>
            <span className="text-[10px] text-stone-500 block">kcal</span>
          </div>

          <div className="border-x border-stone-100">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
              Restantes
            </span>
            <span className="text-xl sm:text-2xl font-bold font-heading text-[#2D5A43]">
              {remainingCalories.toLocaleString('es-ES')}
            </span>
            <span className="text-[10px] text-stone-500 block">kcal</span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
              Objetivo
            </span>
            <span className="text-xl sm:text-2xl font-bold font-heading text-stone-800">
              {targetCalories.toLocaleString('es-ES')}
            </span>
            <span className="text-[10px] text-stone-500 block">kcal</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2D5A43] rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (consumedCalories / targetCalories) * 100)}%` }}
          />
        </div>
      </div>

      {/* Main Action: + Añadir comida with 3 options visible */}
      <div className="bg-[#FAF9F7] rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-heading text-[#181C1A]">
            + Añadir comida
          </h3>
          <span className="text-xs text-stone-500">Selecciona el método</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Option 1: Buscar alimento */}
          <button
            onClick={() => openAddFoodModal('search', 'comida')}
            className="flex items-center gap-3 p-3.5 bg-white hover:bg-stone-50 rounded-2xl border border-stone-200/80 transition text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 group-hover:bg-[#2D5A43] group-hover:text-white flex items-center justify-center shrink-0 transition">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#181C1A]">1. Buscar alimento</h4>
              <p className="text-[11px] text-stone-500">Base de datos rápida</p>
            </div>
          </button>

          {/* Option 2: Escribir qué he comido */}
          <button
            onClick={() => openAddFoodModal('text', 'comida')}
            className="flex items-center gap-3 p-3.5 bg-white hover:bg-stone-50 rounded-2xl border border-stone-200/80 transition text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 group-hover:bg-[#2D5A43] group-hover:text-white flex items-center justify-center shrink-0 transition">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#181C1A]">2. Escribir qué comí</h4>
              <p className="text-[11px] text-stone-500">Estimación con IA</p>
            </div>
          </button>

          {/* Option 3: Analizar comida con foto mediante IA */}
          <button
            onClick={() => openAddFoodModal('photo', 'comida')}
            className="flex items-center gap-3 p-3.5 bg-white hover:bg-stone-50 rounded-2xl border border-stone-200/80 transition text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 group-hover:bg-[#2D5A43] group-hover:text-white flex items-center justify-center shrink-0 transition">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#181C1A]">3. Foto con IA</h4>
              <p className="text-[11px] text-stone-500">Reconocimiento visual</p>
            </div>
          </button>
        </div>
      </div>

      {/* HISTORIAL DE COMIDAS: Desayuno, Comida, Cena, Snacks */}
      <div className="space-y-4">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
          Historial de hoy
        </div>

        {mealSections.map(({ type, title, icon: Icon }) => {
          const mealItems = dayLog.foods.filter((f) => f.mealType === type);
          const mealCalories = mealItems.reduce((acc, f) => acc + f.calories, 0);
          const mealProtein = Math.round(mealItems.reduce((acc, f) => acc + f.protein, 0));
          const mealCarbs = Math.round(mealItems.reduce((acc, f) => acc + f.carbs, 0));
          const mealFat = Math.round(mealItems.reduce((acc, f) => acc + f.fat, 0));

          return (
            <div
              key={type}
              className="bg-white rounded-3xl border border-stone-200/70 shadow-xs overflow-hidden"
            >
              {/* Meal Section Header */}
              <div
                onClick={() => toggleSection(type)}
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-stone-50/60 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold font-heading text-[#181C1A] capitalize">
                      {title}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-stone-500">
                      <span>{mealItems.length} {mealItems.length === 1 ? 'alimento' : 'alimentos'}</span>
                      {mealItems.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-700 font-medium">P: {mealProtein}g</span>
                          <span className="text-amber-700 font-medium">C: {mealCarbs}g</span>
                          <span className="text-stone-600 font-medium">G: {mealFat}g</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-bold font-heading text-[#181C1A]">
                      {mealCalories}
                    </span>
                    <span className="text-xs text-stone-500 ml-1">kcal</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddFoodModal('search', type);
                    }}
                    className="w-8 h-8 rounded-full bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-600 flex items-center justify-center transition"
                    title={`Añadir a ${title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform ${
                      expandedSection[type] ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Items List */}
              {expandedSection[type] && (
                <div className="border-t border-stone-100 p-4 pt-2 space-y-2">
                  {mealItems.length === 0 ? (
                    <div className="text-center py-4 text-xs text-stone-400">
                      Aún no has registrado ningún alimento en {title.toLowerCase()}.
                      <div className="mt-2">
                        <button
                          onClick={() => openAddFoodModal('search', type)}
                          className="text-[#2D5A43] font-semibold underline text-xs"
                        >
                          + Registrar ahora
                        </button>
                      </div>
                    </div>
                  ) : (
                    mealItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-[#FAF9F7] rounded-2xl flex items-center justify-between border border-stone-100 group hover:border-stone-200"
                      >
                        <div className="flex-1 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#181C1A]">{item.name}</span>
                            {item.source === 'ai_text' && (
                              <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">
                                IA Texto
                              </span>
                            )}
                            {item.source === 'ai_photo' && (
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">
                                IA Foto
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5">
                            {item.portion} • {item.timestamp}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-stone-500">
                            <span>P: <strong className="text-emerald-700">{item.protein}g</strong></span>
                            <span>C: <strong className="text-amber-700">{item.carbs}g</strong></span>
                            <span>G: <strong className="text-stone-700">{item.fat}g</strong></span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-stone-800">
                            ≈ {item.calories} kcal
                          </span>
                          <button
                            onClick={() => removeFoodItem(item.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 transition opacity-80 hover:opacity-100"
                            title="Eliminar de la lista"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mandatory Medical / Estimations Disclaimer */}
      <div className="p-4 bg-stone-100/80 border border-stone-200/60 rounded-2xl flex items-start gap-2.5 text-xs text-stone-600">
        <AlertCircle className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
        <p>
          <strong>Importante:</strong> Las calorías mostradas son <span className="underline">estimaciones orientativas</span> y nunca deben interpretarse como prescripción médica o nutricional clínica estricta.
        </p>
      </div>

    </div>
  );
};
