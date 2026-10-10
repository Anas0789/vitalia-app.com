import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { Bell, X, ArrowRight, Droplet, Utensils, Footprints } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const {
    activeToastNotification,
    dismissToastNotification,
    openAddFoodModal,
    addWater,
    setActiveScreen,
  } = useVitalia();

  if (!activeToastNotification) return null;

  const handleAction = () => {
    const id = activeToastNotification.id;
    if (id === 'rem_breakfast') openAddFoodModal('search', 'desayuno');
    else if (id === 'rem_lunch') openAddFoodModal('search', 'comida');
    else if (id === 'rem_dinner') openAddFoodModal('search', 'cena');
    else if (id === 'rem_water') addWater(250);
    else if (id === 'rem_steps') setActiveScreen('ejercicio');
    else openAddFoodModal('search', 'comida');

    dismissToastNotification();
  };

  return (
    <div className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto animate-in slide-in-from-top-4 duration-300">
      <div className="bg-[#181C1A] text-white rounded-3xl p-4 shadow-2xl border border-stone-800 flex items-start justify-between gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#2D5A43] text-white flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-amber-300" />
        </div>

        <div className="flex-1 space-y-1">
          <h4 className="text-xs font-bold font-heading text-white tracking-wide">
            {activeToastNotification.title}
          </h4>
          <p className="text-xs text-stone-300 leading-snug">
            {activeToastNotification.body}
          </p>

          <div className="pt-1.5 flex items-center gap-3">
            <button
              onClick={handleAction}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1"
            >
              <span>Atender ahora</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          onClick={dismissToastNotification}
          className="text-stone-400 hover:text-white p-1 rounded-full"
          aria-label="Cerrar notificación"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
