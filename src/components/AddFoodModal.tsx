import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { COMMON_FOODS_DATABASE } from '../data/initialData';
import { MealType, FoodItem } from '../types';
import { 
  X, 
  Search, 
  Sparkles, 
  Camera, 
  Check, 
  Plus, 
  AlertCircle, 
  Utensils, 
  Upload, 
  RefreshCw,
  Flame,
  Lock
} from 'lucide-react';

export const AddFoodModal: React.FC = () => {
  const {
    isAddFoodModalOpen,
    setIsAddFoodModalOpen,
    addFoodModalTab,
    targetMealType,
    addFoodItem,
    isPro,
    openPaywall,
  } = useVitalia();

  const [activeTab, setActiveTab] = useState<'search' | 'text' | 'photo'>(addFoodModalTab);
  const [selectedMeal, setSelectedMeal] = useState<MealType>(targetMealType);

  // Tab 1: Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [portionMultiplier, setPortionMultiplier] = useState(1);
  const [customFoodForm, setCustomFoodForm] = useState({
    name: '',
    portion: '1 ración',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });
  const [showCustomManual, setShowCustomManual] = useState(false);

  // Tab 2: Text AI state
  const [foodText, setFoodText] = useState('');
  const [isAnalyzingText, setIsAnalyzingText] = useState(false);
  const [textAnalysisResult, setTextAnalysisResult] = useState<any | null>(null);

  // Tab 3: Photo AI state
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [imageAnalysisResult, setImageAnalysisResult] = useState<any | null>(null);

  // Sync tab when modal opens
  React.useEffect(() => {
    setActiveTab(addFoodModalTab);
    setSelectedMeal(targetMealType);
  }, [addFoodModalTab, targetMealType, isAddFoodModalOpen]);

  if (!isAddFoodModalOpen) return null;

  // Filtered foods for search
  const filteredFoods = COMMON_FOODS_DATABASE.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddFromSearch = (food: typeof COMMON_FOODS_DATABASE[0]) => {
    addFoodItem({
      name: food.name,
      portion: portionMultiplier === 1 ? food.portion : `${portionMultiplier}x ${food.portion}`,
      calories: Math.round(food.calories * portionMultiplier),
      protein: Math.round(food.protein * portionMultiplier * 10) / 10,
      carbs: Math.round(food.carbs * portionMultiplier * 10) / 10,
      fat: Math.round(food.fat * portionMultiplier * 10) / 10,
      mealType: selectedMeal,
      source: 'search',
    });
    setIsAddFoodModalOpen(false);
  };

  const handleAddManualCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFoodForm.name || !customFoodForm.calories) return;
    addFoodItem({
      name: customFoodForm.name,
      portion: customFoodForm.portion || '1 ración',
      calories: Number(customFoodForm.calories) || 0,
      protein: Number(customFoodForm.protein) || 0,
      carbs: Number(customFoodForm.carbs) || 0,
      fat: Number(customFoodForm.fat) || 0,
      mealType: selectedMeal,
      source: 'manual',
    });
    setIsAddFoodModalOpen(false);
  };

  // Text AI analysis
  const handleAnalyzeText = async () => {
    if (!foodText.trim()) return;
    setIsAnalyzingText(true);
    setTextAnalysisResult(null);

    try {
      const res = await fetch('/api/analyze-food-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: foodText, mealType: selectedMeal }),
      });
      const data = await res.json();
      setTextAnalysisResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingText(false);
    }
  };

  const handleSaveTextAnalysis = () => {
    if (!textAnalysisResult) return;

    if (textAnalysisResult.items && textAnalysisResult.items.length > 0) {
      textAnalysisResult.items.forEach((item: any) => {
        addFoodItem({
          name: item.name,
          portion: item.portion || 'Porción estimada',
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          mealType: selectedMeal,
          source: 'ai_text',
        });
      });
    } else {
      addFoodItem({
        name: textAnalysisResult.summary || foodText,
        portion: 'Estimado IA',
        calories: textAnalysisResult.totalCalories,
        protein: textAnalysisResult.totalProtein,
        carbs: textAnalysisResult.totalCarbs,
        fat: textAnalysisResult.totalFat,
        mealType: selectedMeal,
        source: 'ai_text',
      });
    }
    setIsAddFoodModalOpen(false);
  };

  // Photo AI analysis
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setImageAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSampleImage = (url: string) => {
    setSelectedImage(url);
    setImageAnalysisResult(null);
  };

  const handleAnalyzeImage = async () => {
    if (!selectedImage) return;
    setIsAnalyzingImage(true);
    setImageAnalysisResult(null);

    try {
      const res = await fetch('/api/analyze-food-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: selectedImage, mealType: selectedMeal }),
      });
      const data = await res.json();
      setImageAnalysisResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  const handleSaveImageAnalysis = () => {
    if (!imageAnalysisResult) return;

    if (imageAnalysisResult.items && imageAnalysisResult.items.length > 0) {
      imageAnalysisResult.items.forEach((item: any) => {
        addFoodItem({
          name: item.name,
          portion: item.portion || 'Porción visual estimada',
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          mealType: selectedMeal,
          source: 'ai_photo',
        });
      });
    } else {
      addFoodItem({
        name: imageAnalysisResult.summary || 'Plato analizado con foto',
        portion: '1 plato',
        calories: imageAnalysisResult.totalCalories,
        protein: imageAnalysisResult.totalProtein,
        carbs: imageAnalysisResult.totalCarbs,
        fat: imageAnalysisResult.totalFat,
        mealType: selectedMeal,
        source: 'ai_photo',
      });
    }
    setIsAddFoodModalOpen(false);
  };

  const sampleMealImages = [
    {
      name: 'Pollo, arroz y ensalada',
      url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Bol de avena y frutos rojos',
      url: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Salmón con espárragos',
      url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-xl rounded-t-[32px] sm:rounded-[32px] shadow-2xl max-h-[92vh] flex flex-col border border-stone-200/70 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 pb-3 border-b border-stone-200/60 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xl font-bold font-heading text-[#181C1A]">Añadir comida</h2>
              <p className="text-xs text-[#5D6B63]">Registra tus alimentos de forma manual o con IA</p>
            </div>
            <button
              onClick={() => setIsAddFoodModalOpen(false)}
              className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Meal selector pills */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F1EFEA] rounded-xl overflow-x-auto">
            {(['desayuno', 'comida', 'cena', 'snacks'] as MealType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedMeal(type)}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold capitalize transition ${
                  selectedMeal === type
                    ? 'bg-white text-[#2D5A43] shadow-xs'
                    : 'text-[#69756F] hover:text-[#181C1A]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* 3 Main Method Tabs requested in prompt */}
          <div className="flex gap-2 mt-3 pt-1 border-t border-stone-100">
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'search'
                  ? 'bg-[#2D5A43] text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Buscar alimento</span>
            </button>

            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'text'
                  ? 'bg-[#2D5A43] text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Escribir qué comí</span>
            </button>

            <button
              onClick={() => {
                if (!isPro) {
                  openPaywall('ai_photo');
                } else {
                  setActiveTab('photo');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'photo'
                  ? 'bg-[#2D5A43] text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Foto IA</span>
              {!isPro && <Lock className="w-3 h-3 text-amber-500" />}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* TAB 1: BUSCAR ALIMENTO */}
          {activeTab === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Buscar pollo, arroz, huevo, salmón, avena..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
                />
              </div>

              {/* Portion adjustment */}
              <div className="flex items-center justify-between px-3 py-2 bg-white rounded-xl border border-stone-200/80 text-xs">
                <span className="text-stone-600 font-medium">Multiplicador de ración:</span>
                <div className="flex items-center gap-1.5">
                  {[0.5, 1, 1.5, 2].map((m) => (
                    <button
                      key={m}
                      onClick={() => setPortionMultiplier(m)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                        portionMultiplier === m
                          ? 'bg-[#2D5A43] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {m}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Food List */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider px-1">
                  Alimentos habituales ({filteredFoods.length})
                </div>

                {filteredFoods.map((food, idx) => {
                  const cal = Math.round(food.calories * portionMultiplier);
                  const p = Math.round(food.protein * portionMultiplier);
                  const c = Math.round(food.carbs * portionMultiplier);
                  const f = Math.round(food.fat * portionMultiplier);

                  return (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-stone-200/70 hover:border-[#2D5A43]/40 transition flex items-center justify-between group"
                    >
                      <div className="flex-1 pr-3">
                        <h4 className="text-sm font-semibold text-[#181C1A]">{food.name}</h4>
                        <p className="text-xs text-stone-500">
                          {portionMultiplier !== 1 ? `${portionMultiplier}x ` : ''}{food.portion} • <span className="font-semibold text-emerald-800">{cal} kcal</span>
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-500">
                          <span className="text-emerald-700 font-medium">P: {p}g</span>
                          <span className="text-amber-700 font-medium">C: {c}g</span>
                          <span className="text-stone-600 font-medium">G: {f}g</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddFromSearch(food)}
                        className="w-9 h-9 rounded-xl bg-[#E8F0EB] text-[#2D5A43] group-hover:bg-[#2D5A43] group-hover:text-white flex items-center justify-center transition shrink-0"
                        title="Añadir a comida"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  );
                })}

                {filteredFoods.length === 0 && (
                  <div className="text-center py-8 text-stone-500 text-xs">
                    No se han encontrado alimentos para "{searchQuery}".
                    <div className="mt-2">
                      <button
                        onClick={() => setShowCustomManual(true)}
                        className="text-[#2D5A43] font-semibold underline"
                      >
                        Crear alimento personalizado
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Custom manual toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomManual(!showCustomManual)}
                  className="w-full py-2.5 text-xs text-[#2D5A43] font-semibold bg-emerald-50 rounded-xl hover:bg-emerald-100 transition"
                >
                  {showCustomManual ? 'Ocultar formulario manual' : '+ Añadir alimento manualmente'}
                </button>

                {showCustomManual && (
                  <form onSubmit={handleAddManualCustom} className="mt-3 p-4 bg-white rounded-2xl border border-stone-200 space-y-3">
                    <h5 className="text-xs font-bold text-stone-700">Entrada manual rápida</h5>
                    <div>
                      <label className="text-[11px] text-stone-500">Nombre del alimento</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Tarta de queso casera"
                        value={customFoodForm.name}
                        onChange={(e) => setCustomFoodForm({ ...customFoodForm, name: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-stone-500">Porción</label>
                        <input
                          type="text"
                          placeholder="Ej. 1 porción (120g)"
                          value={customFoodForm.portion}
                          onChange={(e) => setCustomFoodForm({ ...customFoodForm, portion: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-stone-500">Calorías (kcal)</label>
                        <input
                          type="number"
                          required
                          placeholder="320"
                          value={customFoodForm.calories}
                          onChange={(e) => setCustomFoodForm({ ...customFoodForm, calories: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] text-stone-500">Proteínas (g)</label>
                        <input
                          type="number"
                          placeholder="8"
                          value={customFoodForm.protein}
                          onChange={(e) => setCustomFoodForm({ ...customFoodForm, protein: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-stone-500">Carbos (g)</label>
                        <input
                          type="number"
                          placeholder="35"
                          value={customFoodForm.carbs}
                          onChange={(e) => setCustomFoodForm({ ...customFoodForm, carbs: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-stone-500">Grasas (g)</label>
                        <input
                          type="number"
                          placeholder="18"
                          value={customFoodForm.fat}
                          onChange={(e) => setCustomFoodForm({ ...customFoodForm, fat: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#2D5A43] text-white rounded-xl text-xs font-semibold hover:bg-[#234735] transition"
                    >
                      Guardar en {selectedMeal}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ESCRIBIR QUÉ HE COMIDO (ANÁLISIS POR IA) */}
          {activeTab === 'text' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-start gap-2.5">
                <Sparkles className="w-5 h-5 text-[#2D5A43] shrink-0 mt-0.5" />
                <div className="text-xs text-[#2D5A43]">
                  <p className="font-semibold">Describe tu comida en lenguaje natural</p>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Ejemplo: <span className="italic">"He comido 150 g de pollo, arroz y una ensalada"</span>.
                    La IA calculará las porciones, calorías y macros aproximados.
                  </p>
                </div>
              </div>

              {/* Sample quick pills */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-stone-500">Ejemplos para probar:</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'He comido 150 g de pollo, arroz y una ensalada',
                    '2 huevos revueltos con 1 tostada integral y medio aguacate',
                    'Plato de lentejas con verduras y un yogur griego',
                    'Batido con 250ml leche, 1 plátano y 30g de avena',
                  ].map((example, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFoodText(example)}
                      className="text-left text-[11px] bg-white border border-stone-200/90 hover:border-[#2D5A43] rounded-lg px-2.5 py-1 text-stone-700 transition"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={foodText}
                  onChange={(e) => setFoodText(e.target.value)}
                  placeholder="Describe qué has comido detallando cantidades o ingredientes si los recuerdas..."
                  className="w-full p-3.5 bg-white border border-stone-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40 resize-none"
                />

                <button
                  type="button"
                  onClick={handleAnalyzeText}
                  disabled={!foodText.trim() || isAnalyzingText}
                  className="w-full py-3 bg-[#2D5A43] disabled:opacity-50 text-white rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#234735] transition shadow-xs"
                >
                  {isAnalyzingText ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analizando con Inteligencia Artificial...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Analizar comida con IA</span>
                    </>
                  )}
                </button>
              </div>

              {/* Results from text analysis */}
              {textAnalysisResult && (
                <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#181C1A]">
                        {textAnalysisResult.summary || 'Comida detectada'}
                      </h4>
                      <p className="text-xs text-stone-500">Estimación nutricional calculada</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-[#2D5A43]">
                        ≈ {textAnalysisResult.totalCalories}
                      </span>
                      <span className="text-xs text-stone-500 ml-1">kcal</span>
                    </div>
                  </div>

                  {/* Macro pills */}
                  <div className="grid grid-cols-3 gap-2 p-2.5 bg-stone-50 rounded-xl text-center text-xs">
                    <div>
                      <span className="block text-stone-400 text-[10px]">Proteínas</span>
                      <span className="font-bold text-[#2D5A43]">{textAnalysisResult.totalProtein}g</span>
                    </div>
                    <div>
                      <span className="block text-stone-400 text-[10px]">Carbohidratos</span>
                      <span className="font-bold text-amber-700">{textAnalysisResult.totalCarbs}g</span>
                    </div>
                    <div>
                      <span className="block text-stone-400 text-[10px]">Grasas</span>
                      <span className="font-bold text-stone-600">{textAnalysisResult.totalFat}g</span>
                    </div>
                  </div>

                  {/* Detailed items */}
                  {textAnalysisResult.items && (
                    <div className="space-y-1.5 border-t border-stone-100 pt-2">
                      <div className="text-[11px] font-semibold text-stone-500">Desglose de alimentos:</div>
                      {textAnalysisResult.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-stone-50">
                          <div>
                            <span className="font-medium text-stone-800">{item.name}</span>
                            <span className="text-stone-400 text-[11px] ml-1.5">({item.portion})</span>
                          </div>
                          <span className="font-semibold text-stone-700">≈ {item.calories} kcal</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Notes / Tips */}
                  {textAnalysisResult.notes && (
                    <p className="text-[11px] text-stone-500 italic bg-amber-50/60 p-2 rounded-lg border border-amber-100">
                      💡 {textAnalysisResult.notes}
                    </p>
                  )}

                  {/* Save button */}
                  <button
                    type="button"
                    onClick={handleSaveTextAnalysis}
                    className="w-full py-2.5 bg-[#2D5A43] text-white rounded-xl text-xs font-semibold hover:bg-[#234735] transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar comida en {selectedMeal}</span>
                  </button>
                </div>
              )}

              {/* Obligatory Medical/Orientative Disclaimer */}
              <div className="flex items-start gap-2 p-3 bg-stone-100/80 rounded-xl text-[11px] text-stone-500">
                <AlertCircle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Aviso:</strong> Las calorías son <span className="underline">estimaciones aproximadas</span> y nunca valores médicos exactos. Pueden variar según el peso real, preparación y salsas.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: ANALIZAR COMIDA CON FOTO (PANTALLA 3) */}
          {activeTab === 'photo' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-stone-100/70 border border-stone-200 rounded-2xl flex items-start gap-2.5">
                <Camera className="w-5 h-5 text-[#2D5A43] shrink-0 mt-0.5" />
                <div className="text-xs text-stone-700">
                  <p className="font-semibold">Reconocimiento visual de alimentos por IA</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Sube una foto de tu plato o selecciona una de muestra para detectar los ingredientes y porciones automáticamente.
                  </p>
                </div>
              </div>

              {/* Upload area */}
              <div className="space-y-2">
                <label className="border-2 border-dashed border-stone-300 hover:border-[#2D5A43] rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer bg-white transition group">
                  <Upload className="w-7 h-7 text-stone-400 group-hover:text-[#2D5A43] mb-1" />
                  <span className="text-xs font-semibold text-stone-700 group-hover:text-[#2D5A43]">
                    Subir foto desde tu dispositivo o cámara
                  </span>
                  <span className="text-[10px] text-stone-400 mt-0.5">JPG, PNG o WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                {/* Quick samples to test instantly without uploading */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-stone-500">O elige una foto de prueba:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {sampleMealImages.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectSampleImage(s.url)}
                        className={`rounded-xl border overflow-hidden p-1 bg-white text-left transition ${
                          selectedImage === s.url ? 'ring-2 ring-[#2D5A43] border-transparent' : 'border-stone-200'
                        }`}
                      >
                        <img src={s.url} alt={s.name} className="w-full h-14 object-cover rounded-lg" />
                        <span className="block text-[10px] font-medium text-stone-700 truncate mt-1">
                          {s.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Selected image preview */}
              {selectedImage && (
                <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-black/5 max-h-56">
                  <img
                    src={selectedImage}
                    alt="Previsualización de comida"
                    className="w-full h-44 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedImage(null);
                        setImageAnalysisResult(null);
                      }}
                      className="p-1 rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Button: Analizar con IA */}
              <button
                type="button"
                onClick={handleAnalyzeImage}
                disabled={!selectedImage || isAnalyzingImage}
                className="w-full py-3 bg-[#2D5A43] disabled:opacity-50 text-white rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#234735] transition shadow-xs"
              >
                {isAnalyzingImage ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Identificando alimentos en la fotografía...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Analizar con IA</span>
                  </>
                )}
              </button>

              {/* Result display as requested in PANTALLA 3 */}
              {imageAnalysisResult && (
                <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#181C1A]">
                        {imageAnalysisResult.summary}
                      </h4>
                      <p className="text-xs text-stone-500">
                        Confianza visual: <span className="font-semibold text-emerald-700">{imageAnalysisResult.confidence || 'Buena'}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-stone-400 block">Total estimado:</span>
                      <span className="text-xl font-bold text-[#2D5A43]">
                        ≈ {imageAnalysisResult.totalCalories} kcal
                      </span>
                    </div>
                  </div>

                  {/* Macro cards */}
                  <div className="grid grid-cols-3 gap-2 p-2 bg-stone-50 rounded-xl text-center text-xs">
                    <div>
                      <span className="text-[10px] text-stone-400 block">Proteínas</span>
                      <span className="font-bold text-[#2D5A43]">{imageAnalysisResult.totalProtein}g</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block">Carbohidratos</span>
                      <span className="font-bold text-amber-700">{imageAnalysisResult.totalCarbs}g</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block">Grasas</span>
                      <span className="font-bold text-stone-600">{imageAnalysisResult.totalFat}g</span>
                    </div>
                  </div>

                  {/* Food items breakdown matching prompt format */}
                  <div className="space-y-2 border-t border-stone-100 pt-2">
                    <div className="text-[11px] font-semibold text-stone-500">Ingredientes identificados:</div>
                    {imageAnalysisResult.items?.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-xl bg-stone-50/70 border border-stone-100 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#181C1A] block">{item.name}</span>
                          <span className="text-[11px] text-stone-500">{item.portion}</span>
                        </div>
                        <span className="font-bold text-[#2D5A43] text-sm">
                          ≈ {item.calories} kcal
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Button: Guardar comida */}
                  <button
                    type="button"
                    onClick={handleSaveImageAnalysis}
                    className="w-full py-2.5 bg-[#2D5A43] text-white rounded-xl text-xs font-semibold hover:bg-[#234735] transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar comida en {selectedMeal}</span>
                  </button>
                </div>
              )}

              {/* Mandatory warning banner requested in prompt:
                  "Los valores son estimaciones y pueden variar según las cantidades, ingredientes y preparación." */}
              <div className="p-3 bg-amber-50/80 border border-amber-200/60 rounded-xl flex items-start gap-2 text-[11px] text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Aviso importante:</strong> Los valores son estimaciones y pueden variar según las cantidades, ingredientes y preparación.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
