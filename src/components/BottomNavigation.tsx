import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { ActiveScreen } from '../types';
import { 
  Home, 
  Utensils, 
  Dumbbell, 
  TrendingUp, 
  User 
} from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const { activeScreen, setActiveScreen } = useVitalia();

  const navItems: Array<{
    id: ActiveScreen;
    label: string;
    icon: any;
  }> = [
    { id: 'hoy', label: 'Inicio', icon: Home },
    { id: 'ejercicio', label: 'Entrenamiento', icon: Dumbbell },
    { id: 'comida', label: 'Nutrición', icon: Utensils },
    { id: 'estadisticas', label: 'Progreso', icon: TrendingUp },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0D1411]/95 backdrop-blur-xl border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.5)] pb-safe select-none">
      <div className="max-w-xl mx-auto px-3 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id || (item.id === 'ejercicio' && (activeScreen === 'entrenador' || activeScreen === 'tu_entrenador' || activeScreen === 'biblioteca'));

          return (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition group relative cursor-pointer ${
                isActive ? 'text-[#00E599]' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <div
                className={`w-10 h-7 flex items-center justify-center rounded-xl transition ${
                  isActive ? 'bg-[#00E599]/15' : 'group-hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.2] text-[#00E599]' : ''}`} />
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-wider font-heading transition ${
                  isActive ? 'font-black text-[#00E599]' : 'font-semibold text-stone-400'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#00E599] mt-0.5 shadow-[0_0_8px_#00E599]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
