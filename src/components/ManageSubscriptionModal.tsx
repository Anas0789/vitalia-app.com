import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { SUBSCRIPTION_PRICING } from '../utils/subscription';
import { 
  X, 
  Crown, 
  Calendar, 
  AlertTriangle, 
  Check, 
  ShieldCheck, 
  RotateCcw,
  RefreshCw
} from 'lucide-react';

export const ManageSubscriptionModal: React.FC = () => {
  const {
    isManageSubscriptionOpen,
    setIsManageSubscriptionOpen,
    userAccount,
    cancelSubscription,
    upgradeToPro,
  } = useVitalia();

  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  if (!isManageSubscriptionOpen) return null;

  const renewalDateFormatted = userAccount.renewsAt
    ? new Date(userAccount.renewsAt).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Próximo periodo';

  const isCancelled = userAccount.subscriptionStatus === 'PRO_CANCELLED';

  const handleCancel = async () => {
    setIsCancelling(true);
    const success = await cancelSubscription();
    setIsCancelling(false);
    if (success) {
      setShowConfirmCancel(false);
      setActionMessage(`Tu suscripción ha sido cancelada. Seguirá activa hasta el ${renewalDateFormatted}.`);
    }
  };

  const handleReactivate = async () => {
    setIsCancelling(true);
    const success = await upgradeToPro(userAccount.billingCycle || 'annual', false);
    setIsCancelling(false);
    if (success) {
      setActionMessage('¡Tu suscripción ha sido reactivada!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl p-5 sm:p-6 border border-stone-200 space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
            <h3 className="text-base font-bold font-heading text-[#181C1A]">
              Gestionar Suscripción
            </h3>
          </div>
          <button
            onClick={() => setIsManageSubscriptionOpen(false)}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current status display */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-500">Plan actual:</span>
            <span className="text-xs font-bold text-[#2D5A43] bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>VITALIA PRO</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-500">Modalidad:</span>
            <span className="font-semibold text-stone-800 capitalize">
              {userAccount.billingCycle === 'annual' ? `Anual (${SUBSCRIPTION_PRICING.annual.priceLabel})` : `Mensual (${SUBSCRIPTION_PRICING.monthly.priceLabel})`}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-500">
              {isCancelled ? 'Vigente hasta:' : 'Próxima renovación:'}
            </span>
            <span className="font-bold text-stone-900 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>{renewalDateFormatted}</span>
            </span>
          </div>

          {/* Cancellation Notice as requested */}
          {isCancelled ? (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 space-y-1">
              <p className="font-bold">Renovación automática desactivada</p>
              <p>Tu suscripción seguirá activa hasta {renewalDateFormatted}.</p>
            </div>
          ) : (
            <div className="p-2.5 bg-emerald-50/70 rounded-xl text-[11px] text-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Tu suscripción está activa.</span>
            </div>
          )}
        </div>

        {actionMessage && (
          <p className="text-xs text-[#2D5A43] font-semibold text-center bg-emerald-50 p-2 rounded-xl">
            {actionMessage}
          </p>
        )}

        {/* Cancellation confirmation or trigger */}
        {!isCancelled ? (
          !showConfirmCancel ? (
            <button
              onClick={() => setShowConfirmCancel(true)}
              className="w-full py-2.5 bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-600 rounded-2xl text-xs font-semibold transition"
            >
              Cancelar suscripción
            </button>
          ) : (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 text-xs">
              <div className="flex items-start gap-2 text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>
                  ¿Seguro que deseas cancelar? Mantendrás el acceso a todas las funciones PRO hasta el <strong>{renewalDateFormatted}</strong>.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowConfirmCancel(false)}
                  className="flex-1 py-2 bg-white border border-stone-200 text-stone-700 rounded-xl font-semibold"
                >
                  Mantener PRO
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isCancelling}
                  className="flex-1 py-2 bg-rose-600 text-white rounded-xl font-semibold hover:bg-rose-700 transition"
                >
                  {isCancelling ? 'Cancelando...' : 'Confirmar cancelación'}
                </button>
              </div>
            </div>
          )
        ) : (
          <button
            onClick={handleReactivate}
            disabled={isCancelling}
            className="w-full py-2.5 bg-[#2D5A43] text-white rounded-2xl text-xs font-bold hover:bg-[#234735] transition shadow-xs flex items-center justify-center gap-1.5"
          >
            {isCancelling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            <span>Reactivar renovación automática</span>
          </button>
        )}

        <button
          onClick={() => setIsManageSubscriptionOpen(false)}
          className="w-full py-2 text-xs text-stone-500 hover:text-stone-800 text-center"
        >
          Cerrar
        </button>

      </div>
    </div>
  );
};
