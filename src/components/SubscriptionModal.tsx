import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { SUBSCRIPTION_PRICING } from '../utils/subscription';
import { BillingCycle } from '../types';
import { 
  X, 
  Crown, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  RotateCcw, 
  CreditCard, 
  Lock, 
  Calendar, 
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export const SubscriptionModal: React.FC = () => {
  const {
    isSubscriptionModalOpen,
    setIsSubscriptionModalOpen,
    upgradeToPro,
    restorePurchases,
    userAccount,
  } = useVitalia();

  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('annual');
  const [withTrial, setWithTrial] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [showDemoCheckout, setShowDemoCheckout] = useState<boolean>(false);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);

  if (!isSubscriptionModalOpen) return null;

  const handleStartCheckout = () => {
    setShowDemoCheckout(true);
  };

  const handleConfirmDemoPayment = async () => {
    setIsProcessing(true);
    const success = await upgradeToPro(selectedCycle, withTrial);
    setIsProcessing(false);
    if (success) {
      setShowDemoCheckout(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    setRestoreMessage(null);
    const success = await restorePurchases();
    setIsRestoring(false);
    if (success) {
      setRestoreMessage('¡Suscripción PRO restaurada con éxito!');
      setTimeout(() => {
        setIsSubscriptionModalOpen(false);
      }, 1500);
    } else {
      setRestoreMessage('No se encontraron compras previas activas para esta cuenta.');
    }
  };

  const benefitsList = [
    'Entrenador IA y coach nutricional continuo',
    'Análisis de comida con foto mediante visión IA',
    'Planes nutricionales y semanales personalizados',
    'Entrenamientos adaptativos y registros de fuerza',
    'Estadísticas avanzadas (semana, mes y año)',
    'Misiones adaptativas y sistema de progreso',
    'Notificaciones inteligentes y recordatorios',
    'Recetas exclusivas con sustitución de ingredientes',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-lg rounded-t-[36px] sm:rounded-[36px] shadow-2xl max-h-[94vh] flex flex-col border border-stone-200 overflow-hidden">
        
        {/* Top Header */}
        <div className="p-4 sm:p-5 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#2D5A43] text-white flex items-center justify-center shadow-xs">
              <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
            </span>
            <span className="text-xs font-black tracking-widest text-[#181C1A] uppercase font-heading">
              VITALIA PRO
            </span>
          </div>

          <button
            onClick={() => {
              setIsSubscriptionModalOpen(false);
              setShowDemoCheckout(false);
            }}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* Main Title & Subtitle requested in prompt */}
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#181C1A] tracking-tight">
              DESBLOQUEA TU SIGUIENTE NIVEL
            </h2>
            <p className="text-xs sm:text-sm text-[#58645E] leading-relaxed max-w-sm mx-auto">
              Convierte tus objetivos en hábitos y tus hábitos en progreso.
            </p>
          </div>

          {!showDemoCheckout ? (
            <>
              {/* Pricing Cards Selection */}
              <div className="space-y-3">
                {/* 1. PLAN ANUAL (MEJOR VALOR) */}
                <div
                  onClick={() => setSelectedCycle('annual')}
                  className={`p-4 rounded-3xl border-2 cursor-pointer transition relative flex items-center justify-between ${
                    selectedCycle === 'annual'
                      ? 'bg-white border-[#2D5A43] shadow-md ring-2 ring-[#2D5A43]/15'
                      : 'bg-white/80 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  {/* Badge MEJOR VALOR */}
                  <div className="absolute -top-3 right-6 bg-[#2D5A43] text-white text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                    {SUBSCRIPTION_PRICING.annual.bestValueBadge}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold font-heading text-[#181C1A]">ANUAL</span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {SUBSCRIPTION_PRICING.annual.savingsBadge}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500">
                      {SUBSCRIPTION_PRICING.annual.priceLabel} ({SUBSCRIPTION_PRICING.annual.equivalentMonthlyLabel})
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center transition border-[#2D5A43]">
                      {selectedCycle === 'annual' && (
                        <div className="w-3 h-3 rounded-full bg-[#2D5A43]" />
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. PLAN MENSUAL */}
                <div
                  onClick={() => setSelectedCycle('monthly')}
                  className={`p-4 rounded-3xl border-2 cursor-pointer transition flex items-center justify-between ${
                    selectedCycle === 'monthly'
                      ? 'bg-white border-[#2D5A43] shadow-md ring-2 ring-[#2D5A43]/15'
                      : 'bg-white/80 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold font-heading text-[#181C1A]">MENSUAL</span>
                    <p className="text-xs text-stone-500">
                      {SUBSCRIPTION_PRICING.monthly.priceLabel} • Facturación mes a mes
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center transition border-[#2D5A43]">
                      {selectedCycle === 'monthly' && (
                        <div className="w-3 h-3 rounded-full bg-[#2D5A43]" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Free Trial Toggle requested in prompt */}
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-950 block">
                    Activar 7 días gratis de prueba
                  </span>
                  <span className="text-[11px] text-emerald-800">
                    No pagarás nada hoy. Después: {selectedCycle === 'annual' ? SUBSCRIPTION_PRICING.annual.priceLabel : SUBSCRIPTION_PRICING.monthly.priceLabel}.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={withTrial}
                  onChange={(e) => setWithTrial(e.target.checked)}
                  className="w-5 h-5 accent-[#2D5A43] cursor-pointer rounded"
                />
              </div>

              {/* Benefits list requested in prompt */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block px-1">
                  Incluido en tu suscripción PRO:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
                  {benefitsList.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 bg-white rounded-xl border border-stone-100">
                      <Check className="w-4 h-4 text-[#2D5A43] shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Primary Action Button requested: "COMENZAR PRO" */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleStartCheckout}
                  className="w-full py-3.5 bg-[#2D5A43] text-white rounded-2xl text-sm font-bold hover:bg-[#234735] transition shadow-md flex items-center justify-center gap-2 group"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {withTrial ? 'COMENZAR 7 DÍAS GRATIS' : 'COMENZAR PRO'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <p className="text-center text-xs text-stone-500">
                  Puedes cancelar cuando quieras.
                </p>
              </div>

              {/* Clear terms disclosure requested in prompt */}
              <div className="p-3 bg-stone-100/70 rounded-2xl text-[11px] text-stone-500 space-y-1">
                <p>
                  <strong>Condiciones claras:</strong> {withTrial ? 'Dispones de 7 días gratuitos de prueba. Puedes cancelar en cualquier momento desde tu perfil antes del fin del periodo para evitar cualquier cargo.' : 'La suscripción se renueva automáticamente según el ciclo elegido hasta que decidas cancelarla.'}
                </p>
              </div>

              {/* Restore Purchases Button requested in prompt */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleRestore}
                  disabled={isRestoring}
                  className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 underline transition"
                >
                  {isRestoring ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                  <span>Restaurar compra previa</span>
                </button>
                {restoreMessage && (
                  <p className="text-xs text-[#2D5A43] font-semibold mt-1">
                    {restoreMessage}
                  </p>
                )}
              </div>
            </>
          ) : (
            /* DEMO CHECKOUT SCREEN */
            <div className="space-y-4 animate-in fade-in">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  <span>Pasarela de Pago Segura (Modo DEMO)</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  Estás probando el prototipo de Vitalia. Este checkout es una simulación segura. <strong>No se realizará ningún cargo a tu tarjeta de crédito o cuenta real.</strong>
                </p>
              </div>

              {/* Order Summary */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                  Resumen del pedido
                </h4>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-stone-800">
                    Suscripción Vitalia PRO ({selectedCycle === 'annual' ? 'Anual' : 'Mensual'})
                  </span>
                  <span className="font-bold text-stone-900">
                    {selectedCycle === 'annual' ? SUBSCRIPTION_PRICING.annual.priceLabel : SUBSCRIPTION_PRICING.monthly.priceLabel}
                  </span>
                </div>
                {withTrial && (
                  <div className="flex justify-between text-xs text-emerald-800 font-medium">
                    <span>Prueba gratuita de 7 días</span>
                    <span>0,00 € hoy</span>
                  </div>
                )}
                <div className="pt-2 border-t border-stone-100 flex justify-between text-sm font-bold text-[#181C1A]">
                  <span>Total a pagar hoy</span>
                  <span className="text-[#2D5A43]">
                    {withTrial ? '0,00 €' : (selectedCycle === 'annual' ? `${SUBSCRIPTION_PRICING.annual.priceEur.toFixed(2).replace('.', ',')} €` : `${SUBSCRIPTION_PRICING.monthly.priceEur.toFixed(2).replace('.', ',')} €`)}
                  </span>
                </div>
              </div>

              {/* Simulated Card input */}
              <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700">Método de pago simulado</span>
                  <div className="flex items-center gap-1.5 text-stone-400">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="text-[10px]">Cifrado SSL</span>
                  </div>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-stone-500" />
                    <span>•••• •••• •••• 4242 (Tarjeta Demo)</span>
                  </div>
                  <span className="text-[10px] text-stone-400">12/28</span>
                </div>

                <div className="text-[11px] text-stone-500">
                  Titular: <strong>{userAccount.name}</strong> ({userAccount.email})
                </div>
              </div>

              {/* Confirm button */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleConfirmDemoPayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-[#2D5A43] text-white rounded-2xl text-sm font-bold hover:bg-[#234735] transition shadow-md flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Procesando pago demo...</span>
                    </>
                  ) : (
                    <>
                      <Crown className="w-4 h-4 text-amber-300" />
                      <span>{withTrial ? 'Confirmar y Comenzar Prueba' : 'Confirmar y Activar PRO'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowDemoCheckout(false)}
                  className="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-800 text-center"
                >
                  Volver a opciones
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
