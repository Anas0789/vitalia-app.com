import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { PRO_FEATURES_CATALOG, SUBSCRIPTION_PRICING } from '../utils/subscription';
import { 
  Lock, 
  Sparkles, 
  X, 
  Check, 
  Crown, 
  ArrowRight, 
  ShieldCheck 
} from 'lucide-react';

export const PaywallModal: React.FC = () => {
  const {
    isPaywallOpen,
    paywallFeatureId,
    closePaywall,
    setIsSubscriptionModalOpen,
  } = useVitalia();

  if (!isPaywallOpen) return null;

  const feature = paywallFeatureId ? PRO_FEATURES_CATALOG[paywallFeatureId] : null;

  const handleOpenSubscription = () => {
    closePaywall();
    setIsSubscriptionModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col border border-stone-200 overflow-hidden">
        
        {/* Header bar */}
        <div className="p-4 flex items-center justify-between border-b border-stone-200/60 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              Función PRO
            </span>
          </div>

          <button
            onClick={closePaywall}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#2D5A43] text-xs font-bold">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>VITALIA PRO</span>
            </div>

            <h3 className="text-xl font-extrabold font-heading text-[#181C1A]">
              Esta función forma parte de VITALIA PRO
            </h3>

            <p className="text-xs sm:text-sm text-[#58645E] leading-relaxed max-w-sm mx-auto">
              {feature
                ? feature.description
                : 'Desbloquea análisis con foto, asistente IA sin límites, planes adaptativos y estadísticas completas.'}
            </p>
          </div>

          {/* Quick value preview */}
          <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-2.5 shadow-xs">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Con Vitalia PRO obtienes:
            </span>
            <div className="space-y-1.5 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#2D5A43] shrink-0" />
                <span>Análisis de alimentos por fotografía mediante visión IA</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#2D5A43] shrink-0" />
                <span>Entrenador y dietista conversacional contextual</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#2D5A43] shrink-0" />
                <span>Planes diarios y semanales 100% personalizados</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#2D5A43] shrink-0" />
                <span>Evolución mensual/anual y recordatorios adaptativos</span>
              </div>
            </div>
          </div>

          {/* Pricing mention */}
          <div className="text-center text-xs text-stone-500">
            Desde solo <strong className="text-stone-800">{SUBSCRIPTION_PRICING.annual.equivalentMonthlyLabel}</strong> (o {SUBSCRIPTION_PRICING.monthly.priceLabel}).
          </div>

          {/* Action buttons requested: "Desbloquear PRO" & "Ahora no" */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleOpenSubscription}
              className="w-full py-3 bg-[#2D5A43] text-white rounded-2xl text-xs sm:text-sm font-bold hover:bg-[#234735] transition shadow-xs flex items-center justify-center gap-2"
            >
              <span>Desbloquear PRO</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={closePaywall}
              className="w-full py-2.5 text-xs font-semibold text-stone-500 hover:text-stone-800 transition text-center"
            >
              Ahora no
            </button>
          </div>

          {/* Non-aggressive reassurance */}
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-stone-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Cancela cuando quieras • Las funciones gratuitas siguen disponibles</span>
          </div>
        </div>

      </div>
    </div>
  );
};
