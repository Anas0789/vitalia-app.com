import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  Sparkles, 
  TrendingUp, 
  BookOpen, 
  ArrowLeft, 
  Activity, 
  Heart,
  Crown,
  Dumbbell,
  Gift,
  Coins
} from 'lucide-react';

export const TopHeader: React.FC = () => {
  const {
    activeScreen,
    setActiveScreen,
    setIsAssistantOpen,
    isPro,
    setIsSubscriptionModalOpen,
    userAccount,
  } = useVitalia();

  // Format today's date in Spanish
  const todayFormatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  const isSubScreen = 
    activeScreen === 'estadisticas' || 
    activeScreen === 'recetas' || 
    activeScreen === 'entrenador' || 
    activeScreen === 'tu_entrenador' ||
    activeScreen === 'biblioteca' ||
    activeScreen === 'recompensas' ||
    activeScreen === 'privacy' ||
    activeScreen === 'terms' ||
    activeScreen === 'privacidad' ||
    activeScreen === 'terminos';

  return (
    <header className="sticky top-0 z-30 bg-[#F8F9FA]/90 backdrop-blur-md border-b border-stone-200/60 pt-safe select-none">
      <div className="max-w-xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        
        {/* Left: Brand or Back button */}
        <div className="flex items-center gap-2.5">
          {isSubScreen ? (
            <button
              onClick={() => setActiveScreen('hoy')}
              className="flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-white border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a Hoy</span>
            </button>
          ) : (
            <div
              onClick={() => setActiveScreen('hoy')}
              className="flex items-center gap-2 cursor-pointer select-none group"
            >
              <div className="w-8 h-8 rounded-xl bg-[#2D5A43] text-white flex items-center justify-center shadow-xs">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <div>
                <span className="font-extrabold font-heading text-lg tracking-wider text-[#181C1A]">
                  VITALIA
                </span>
                <span className="text-[10px] text-stone-400 font-medium block -mt-1 capitalize">
                  {todayFormatted}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right quick tools: Recompensas, Recetas, Estadísticas, Entrenador PRO, Asistente AI, PRO */}
        <div className="flex items-center gap-1.5">
          {/* Recompensas Físicas shortcut */}
          <button
            onClick={() => setActiveScreen('recompensas')}
            className={`flex items-center gap-1 py-1.5 px-2.5 rounded-xl border transition cursor-pointer text-xs font-bold ${
              activeScreen === 'recompensas'
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-white text-amber-700 border-amber-200/70 hover:bg-amber-50'
            }`}
            title="Tienda de Recompensas Físicas Vitalia"
          >
            <Gift className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline font-extrabold">{userAccount.vitaliaPoints || 0} pts</span>
          </button>

          {/* Subscription Badge / CTA */}
          {isPro ? (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-[#2D5A43] border border-emerald-200 text-xs font-bold">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="hidden sm:inline">PRO</span>
            </div>
          ) : (
            <button
              onClick={() => setIsSubscriptionModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-900 text-xs font-bold transition shadow-xs cursor-pointer"
              title="Desbloquear Vitalia PRO"
            >
              <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
              <span className="hidden sm:inline">PRO</span>
            </button>
          )}

          {/* Entrenador PRO */}
          <button
            onClick={() => setActiveScreen('entrenador')}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              activeScreen === 'entrenador'
                ? 'bg-[#2D5A43] text-white border-[#2D5A43]'
                : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900 hover:bg-stone-50'
            }`}
            title="Mi Entrenamiento - Entrenador 1 a 1"
          >
            <Dumbbell className="w-4 h-4 text-emerald-600" />
          </button>

          {/* Recetas */}
          <button
            onClick={() => setActiveScreen('recetas')}
            className={`p-2 rounded-xl border transition ${
              activeScreen === 'recetas'
                ? 'bg-[#2D5A43] text-white border-[#2D5A43]'
                : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900 hover:bg-stone-50'
            }`}
            title="Recetas saludables"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Estadísticas */}
          <button
            onClick={() => setActiveScreen('estadisticas')}
            className={`p-2 rounded-xl border transition ${
              activeScreen === 'estadisticas'
                ? 'bg-[#2D5A43] text-white border-[#2D5A43]'
                : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900 hover:bg-stone-50'
            }`}
            title="Estadísticas y evolución"
          >
            <TrendingUp className="w-4 h-4" />
          </button>

          {/* Asistente AI coach drawer trigger */}
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#2D5A43] text-xs font-bold transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Asistente IA</span>
          </button>
        </div>

      </div>
    </header>
  );
};
