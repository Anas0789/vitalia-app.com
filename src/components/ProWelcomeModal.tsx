import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { Crown, Sparkles, Check, ArrowRight } from 'lucide-react';

export const ProWelcomeModal: React.FC = () => {
  const { isProWelcomeOpen, setIsProWelcomeOpen, userAccount } = useVitalia();

  if (!isProWelcomeOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-[#FAF9F7] w-full max-w-md rounded-[36px] shadow-2xl p-6 sm:p-8 border border-stone-200 text-center space-y-6 relative overflow-hidden">
        
        {/* Decorative background glow */}
        <div className="absolute -top-20 -left-20 w-44 h-44 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />

        {/* Celebration icon */}
        <div className="relative mx-auto w-20 h-20 rounded-3xl bg-[#2D5A43] text-white flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition duration-300">
          <Crown className="w-10 h-10 text-amber-300 fill-amber-300" />
          <div className="absolute -top-2 -right-2 text-2xl animate-bounce">
            🎉
          </div>
        </div>

        {/* Headings requested in prompt */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black uppercase tracking-wider">
            <span>👑 PRO ACTIVADO</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#181C1A] tracking-tight">
            ¡BIENVENIDO A VITALIA PRO!
          </h2>

          <p className="text-xs sm:text-sm text-[#58645E]">
            Tu siguiente nivel comienza ahora.
          </p>
        </div>

        {/* Visual unlocked list */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-2 text-left text-xs shadow-xs">
          <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
            Funciones premium desbloqueadas:
          </span>
          <div className="space-y-1.5 text-stone-700">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#2D5A43] shrink-0 font-bold" />
              <span>Análisis fotográfico de comida con visión IA</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#2D5A43] shrink-0 font-bold" />
              <span>Entrenador y coach conversacional contextual ilimitado</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#2D5A43] shrink-0 font-bold" />
              <span>Generación de planes diarios y semanales con IA</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#2D5A43] shrink-0 font-bold" />
              <span>Historial avanzado y promedios mensuales y anuales</span>
            </div>
          </div>
        </div>

        {/* Status preview */}
        <div className="text-[11px] text-stone-500 bg-stone-100/70 p-2.5 rounded-xl">
          {userAccount.isTrialActive ? (
            <span>Prueba gratuita de 7 días activa. Próxima renovación: {new Date(userAccount.trialEndsAt || '').toLocaleDateString('es-ES')}.</span>
          ) : (
            <span>Suscripción activa. Próxima renovación: {new Date(userAccount.renewsAt || '').toLocaleDateString('es-ES')}.</span>
          )}
        </div>

        {/* Action button */}
        <button
          onClick={() => setIsProWelcomeOpen(false)}
          className="w-full py-3.5 bg-[#2D5A43] text-white rounded-2xl text-xs sm:text-sm font-bold hover:bg-[#234735] transition shadow-md flex items-center justify-center gap-2"
        >
          <span>Comenzar a explorar</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
};
