import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { Recipe, MealType } from '../types';
import { 
  Search, 
  Clock, 
  Flame, 
  Plus, 
  Check, 
  Filter, 
  X, 
  ChevronRight,
  BookOpen
} from 'lucide-react';

export const RecipesScreen: React.FC = () => {
  const { recipes, logRecipeAsMeal, setActiveScreen } = useVitalia();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('Todos');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [targetMeal, setTargetMeal] = useState<MealType>('comida');
  const [loggedStatus, setLoggedStatus] = useState<Record<string, boolean>>({});

  const filterChips = [
    'Todos',
    'Desayuno',
    'Comida',
    'Cena',
    'Alta proteína',
    'Bajas calorías',
    'Rápidas',
  ];

  const filteredRecipes = recipes.filter((rec) => {
    // Search query match
    const matchesSearch = rec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Filter chip match
    if (activeFilter === 'Todos') return true;
    if (activeFilter === 'Desayuno') return rec.category === 'desayuno';
    if (activeFilter === 'Comida') return rec.category === 'comida';
    if (activeFilter === 'Cena') return rec.category === 'cena';
    if (activeFilter === 'Alta proteína') return rec.protein >= 25;
    if (activeFilter === 'Bajas calorías') return rec.calories <= 350;
    if (activeFilter === 'Rápidas') return rec.prepTimeMin <= 15;

    return true;
  });

  const handleLogRecipe = (recipe: Recipe) => {
    logRecipeAsMeal(recipe, targetMeal);
    setLoggedStatus((prev) => ({ ...prev, [recipe.id]: true }));
    setTimeout(() => {
      setSelectedRecipe(null);
    }, 1200);
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
          Recetas Saludables
        </h1>
        <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
          Platos equilibrados con macros calculados y preparación paso a paso
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
        <input
          type="text"
          placeholder="Buscar por receta, ingrediente..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40 shadow-xs"
        />
      </div>

      {/* Filter Chips requested in prompt */}
      <div className="overflow-x-auto pb-1 scrollbar-none">
        <div className="flex gap-2">
          {filterChips.map((chip) => (
            <button
              key={chip}
              onClick={() => setActiveFilter(chip)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                activeFilter === chip
                  ? 'bg-[#2D5A43] text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-50'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Recipes Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredRecipes.map((recipe) => (
          <div
            key={recipe.id}
            onClick={() => {
              setSelectedRecipe(recipe);
              setTargetMeal(recipe.category === 'snack' ? 'snacks' : recipe.category);
            }}
            className="bg-white rounded-3xl border border-stone-200/70 shadow-xs overflow-hidden group cursor-pointer hover:border-[#2D5A43]/40 transition flex flex-col"
          >
            {/* Image */}
            <div className="relative h-44 overflow-hidden bg-stone-100">
              <img
                src={recipe.imageUrl}
                alt={recipe.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute top-3 left-3 flex gap-1.5">
                <span className="px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-stone-800 shadow-xs capitalize">
                  {recipe.category}
                </span>
                <span className="px-2.5 py-1 bg-[#2D5A43]/90 text-white backdrop-blur-md rounded-full text-[10px] font-bold shadow-xs">
                  {recipe.prepTimeMin} min
                </span>
              </div>
            </div>

            {/* Info Body */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-base font-bold font-heading text-[#181C1A] group-hover:text-[#2D5A43] transition">
                  {recipe.name}
                </h3>
                <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                  {recipe.description}
                </p>
              </div>

              {/* Macros bar requested in prompt */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-[#2D5A43]">
                    {recipe.calories}
                  </span>
                  <span className="text-xs text-stone-500 ml-1">kcal</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-stone-500">
                  <span>P: <strong className="text-emerald-700">{recipe.protein}g</strong></span>
                  <span>C: <strong className="text-amber-700">{recipe.carbs}g</strong></span>
                  <span>G: <strong className="text-stone-700">{recipe.fat}g</strong></span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredRecipes.length === 0 && (
          <div className="col-span-full py-12 text-center text-stone-500 text-xs">
            No se encontraron recetas con el filtro "{activeFilter}".
          </div>
        )}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-[#FAF9F7] w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] shadow-2xl max-h-[92vh] flex flex-col border border-stone-200 overflow-hidden">
            
            {/* Modal Image Header */}
            <div className="relative h-48 sm:h-56 shrink-0 bg-stone-100">
              <img
                src={selectedRecipe.imageUrl}
                alt={selectedRecipe.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedRecipe(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white hover:bg-black/70 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <h2 className="text-xl font-bold font-heading text-[#181C1A]">
                  {selectedRecipe.name}
                </h2>
                <div className="flex items-center gap-3 mt-1 text-xs text-stone-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    {selectedRecipe.prepTimeMin} minutos
                  </span>
                  <span>•</span>
                  <span>Dificultad: {selectedRecipe.difficulty}</span>
                </div>
              </div>

              {/* Macro stats */}
              <div className="grid grid-cols-4 gap-2 p-3 bg-white rounded-2xl border border-stone-200/80 text-center text-xs">
                <div>
                  <span className="text-[10px] text-stone-400 block">Calorías</span>
                  <span className="font-bold text-[#2D5A43] text-sm">{selectedRecipe.calories}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block">Proteína</span>
                  <span className="font-bold text-emerald-800">{selectedRecipe.protein}g</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block">Carbos</span>
                  <span className="font-bold text-amber-700">{selectedRecipe.carbs}g</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block">Grasas</span>
                  <span className="font-bold text-stone-600">{selectedRecipe.fat}g</span>
                </div>
              </div>

              {/* Ingredients */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Ingredientes necesarios
                </h4>
                <ul className="space-y-1 bg-white p-3.5 rounded-2xl border border-stone-200/70 text-xs text-stone-700">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43]" />
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Steps */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Instrucciones de preparación
                </h4>
                <div className="space-y-2 bg-white p-3.5 rounded-2xl border border-stone-200/70 text-xs text-stone-700">
                  {selectedRecipe.instructions.map((step, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="font-bold text-[#2D5A43] shrink-0">{i + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Log as meal form */}
              <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2D5A43]">Añadir a mi comida de hoy:</span>
                  <select
                    value={targetMeal}
                    onChange={(e) => setTargetMeal(e.target.value as MealType)}
                    className="bg-white border border-stone-200 rounded-lg px-2 py-1 text-xs font-semibold capitalize text-[#2D5A43]"
                  >
                    <option value="desayuno">Desayuno</option>
                    <option value="comida">Comida</option>
                    <option value="cena">Cena</option>
                    <option value="snacks">Snacks</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleLogRecipe(selectedRecipe)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    loggedStatus[selectedRecipe.id]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#2D5A43] text-white hover:bg-[#234735]'
                  }`}
                >
                  {loggedStatus[selectedRecipe.id] ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>¡Añadida a tu registro de hoy!</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Añadir ración al diario</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
