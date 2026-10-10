import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  X, 
  Bell, 
  Clock, 
  Check, 
  Play, 
  ShieldCheck, 
  Coffee, 
  Sun, 
  Moon, 
  Droplet, 
  Footprints 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const RemindersSettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const {
    reminders,
    toggleReminder,
    triggerManualReminderTest,
    isPro,
    openPaywall,
  } = useVitalia();

  const [permissionState, setPermissionState] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  if (!isOpen) return null;

  const handleRequestNativePermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setPermissionState(perm);
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'breakfast': return Coffee;
      case 'lunch': return Sun;
      case 'dinner': return Moon;
      case 'water': return Droplet;
      case 'steps': return Footprints;
      default: return Bell;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-[#FAF9F7] w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] shadow-2xl max-h-[90vh] flex flex-col border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-heading text-[#181C1A]">
                Recordatorios y Hábitos
              </h3>
              <p className="text-xs text-stone-500">Notificaciones locales para no olvidar tus registros</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* Web notification permission card */}
          {permissionState !== 'granted' && (
            <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-start justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-[#2D5A43] block">
                  Activar notificaciones del sistema
                </span>
                <span className="text-stone-600 block mt-0.5 leading-snug">
                  Recibe avisos discretos en las horas clave aunque estés en otra pestaña.
                </span>
              </div>
              <button
                onClick={handleRequestNativePermission}
                className="px-3 py-1.5 bg-[#2D5A43] text-white rounded-xl text-xs font-semibold hover:bg-[#234735] shrink-0"
              >
                Permitir
              </button>
            </div>
          )}

          {/* Reminders List */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-1">
              Horarios configurados
            </div>

            {reminders.map((rem) => {
              const Icon = getIcon(rem.type);
              return (
                <div
                  key={rem.id}
                  className="p-3.5 bg-white rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-[#181C1A]">{rem.title}</h4>
                        <span className="text-[11px] font-semibold text-[#2D5A43] bg-emerald-50 px-2 py-0.5 rounded-md">
                          {rem.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 leading-tight">
                        {rem.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => triggerManualReminderTest(rem.id)}
                      className="p-1.5 text-stone-400 hover:text-[#2D5A43] transition"
                      title="Probar aviso ahora"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rem.enabled}
                        onChange={() => toggleReminder(rem.id)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#2D5A43]"></div>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Test reminder button */}
          <div className="pt-2">
            <button
              onClick={() => triggerManualReminderTest('rem_lunch')}
              className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <Play className="w-3.5 h-3.5 text-[#2D5A43]" />
              <span>Simular notificación de almuerzo de prueba</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
