import React, { useState } from 'react';
import { VitaliaReward } from '../types';
import { useVitalia } from '../context/VitaliaContext';
import { RewardProductMockup } from './RewardProductMockup';
import { 
  X, 
  CheckCircle2, 
  Package, 
  Truck, 
  Sparkles, 
  MapPin, 
  User, 
  AlertCircle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface Props {
  reward: VitaliaReward | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

export const RewardRedemptionModal: React.FC<Props> = ({
  reward,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { userProfile, userAccount, redeemReward } = useVitalia();

  // Form State
  const [selectedSize, setSelectedSize] = useState<string>(
    reward?.availableSizes?.[0] || 'M'
  );
  const [fullName, setFullName] = useState(userProfile.name || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [step, setStep] = useState<'details' | 'confirm' | 'completed'>('details');
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrderId, setCreatedOrderId] = useState<string>('');

  if (!isOpen || !reward) return null;

  const currentPoints = userAccount.vitaliaPoints || 0;
  const currentStreak = userAccount.streak || 0;
  const isPointsCategory = reward.category === 'puntos';
  const pointsRequired = reward.requiredPoints || 0;
  const streakRequired = reward.requiredStreakDays || 0;

  const isEligible = isPointsCategory 
    ? currentPoints >= pointsRequired 
    : currentStreak >= streakRequired || (userAccount.bestStreak || 0) >= streakRequired;

  const handleProceedToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Por favor, indica el nombre completo del destinatario.');
      return;
    }
    if (!address.trim()) {
      setErrorMsg('Indica la dirección completa para el envío del paquete.');
      return;
    }
    if (!city.trim() || !postalCode.trim()) {
      setErrorMsg('Indica la ciudad y código postal para el transporte.');
      return;
    }

    setStep('confirm');
  };

  const handleConfirmRedemption = () => {
    const res = redeemReward(reward.id, {
      fullName: fullName.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      size: selectedSize,
    });

    if (res.success && res.order) {
      setCreatedOrderId(res.order.orderId);
      setStep('completed');
      onSuccess(res.order.orderId);
    } else {
      setErrorMsg(res.message);
      setStep('details');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="w-full sm:max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#2D5A43] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              RECOMPENSA FÍSICA
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* STEP 1: DETAILS & SHIPPING FORM */}
          {step === 'details' && (
            <div className="space-y-5">
              
              {/* Product Preview Card */}
              <div className="flex items-center gap-4 bg-[#FAF9F7] p-4 rounded-2xl border border-stone-200/80">
                <div className="w-20 h-20 shrink-0">
                  <RewardProductMockup type={reward.imageType} className="h-full w-full" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold font-heading text-stone-900 leading-tight">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">
                    {reward.subtitle}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    {isPointsCategory ? (
                      <span className="text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                        🪙 {pointsRequired} Puntos
                      </span>
                    ) : (
                      <span className="text-xs font-black text-[#1E3A2F] bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        🔥 Hito {streakRequired} Días
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Requirement Check Banner */}
              {isEligible ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <strong className="font-bold block">¡Recompensa desbloqueada!</strong>
                    <span>
                      {isPointsCategory 
                        ? `Tienes ${currentPoints} puntos disponibles para canjear este producto físico.`
                        : `Has completado el hito de constancia requerido.`}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-950">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <div>
                    <strong className="font-bold block">Requisitos insuficientes</strong>
                    <span>
                      {isPointsCategory
                        ? `Te faltan ${pointsRequired - currentPoints} puntos para canjear esta recompensa.`
                        : `Te faltan ${streakRequired - currentStreak} días de racha para este hito.`}
                    </span>
                  </div>
                </div>
              )}

              {/* Shipping & Specs Form */}
              <form onSubmit={handleProceedToConfirm} className="space-y-4">
                
                {/* Size selector if available */}
                {reward.availableSizes && reward.availableSizes.length > 1 && (
                  <div>
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5">
                      Selecciona tu talla
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {reward.availableSizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                            selectedSize === sz
                              ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Shipping Destination */}
                <div className="space-y-3 pt-1">
                  <span className="text-xs font-bold text-stone-700 uppercase tracking-wider block flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#2D5A43]" />
                    <span>Datos de Envío Físico</span>
                  </span>

                  <div>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nombre y apellidos del destinatario"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Dirección (calle, número, piso/puerta)"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ciudad / Provincia"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
                    />
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="Código Postal"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                    {errorMsg}
                  </p>
                )}

                {/* Action button */}
                <button
                  type="submit"
                  disabled={!isEligible}
                  className={`w-full py-4 rounded-2xl font-black font-heading text-sm uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                    isEligible
                      ? 'bg-[#1E3A2F] hover:bg-[#2D5A43] text-white active:scale-98'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <span>CONTINUAR AL CANJE</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

            </div>
          )}

          {/* STEP 2: CONFIRMATION PROMPT */}
          {step === 'confirm' && (
            <div className="space-y-6 text-center py-2 animate-in fade-in">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center shadow-inner">
                <Package className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-stone-400">
                  Confirmación de canje
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-heading text-stone-900">
                  ¿Quieres canjear {isPointsCategory ? `${pointsRequired} Puntos VITALIA` : `tu recompensa de ${streakRequired} días`}?
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  {isPointsCategory 
                    ? `Se descontarán ${pointsRequired} puntos de tu saldo actual (${currentPoints} pts). Tu saldo posterior será de ${currentPoints - pointsRequired} pts.`
                    : `Se registrará tu solicitud de envío para el hito de constancia alcanzado.`}
                </p>
              </div>

              {/* Order summary box */}
              <div className="bg-[#FAF9F7] p-4 rounded-2xl border border-stone-200 text-left text-xs space-y-2">
                <div className="flex justify-between pb-2 border-b border-stone-200/70">
                  <span className="text-stone-500">Producto:</span>
                  <strong className="text-stone-900 font-bold">{reward.title}</strong>
                </div>
                {reward.availableSizes && (
                  <div className="flex justify-between pb-2 border-b border-stone-200/70">
                    <span className="text-stone-500">Talla seleccionada:</span>
                    <strong className="text-stone-900 font-bold">{selectedSize}</strong>
                  </div>
                )}
                <div className="flex justify-between pb-2 border-b border-stone-200/70">
                  <span className="text-stone-500">Destinatario:</span>
                  <span className="text-stone-800 font-semibold">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Entrega en:</span>
                  <span className="text-stone-800 font-semibold text-right max-w-[200px] truncate">
                    {address}, {city} ({postalCode})
                  </span>
                </div>
              </div>

              {/* Dual Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="py-3.5 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={handleConfirmRedemption}
                  className="py-3.5 px-4 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-black font-heading text-xs uppercase tracking-wider transition shadow-md cursor-pointer active:scale-98"
                >
                  Confirmar canje
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: COMPLETED SUCCESS */}
          {step === 'completed' && (
            <div className="text-center space-y-6 py-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-[#1E3A2F] mx-auto flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                  ¡RECOMPENSA CANJEADA!
                </span>
                <h3 className="text-2xl font-black font-heading text-stone-900">
                  Pedido Registrado con Éxito 🎉
                </h3>
                <p className="text-xs text-stone-600 max-w-sm mx-auto">
                  Tu solicitud ha sido guardada en estado <strong>PROCESSING</strong>. Podrás ver el seguimiento en tu sección "Mis Recompensas".
                </p>
              </div>

              {/* Order reference badge */}
              <div className="p-3 bg-stone-100 rounded-xl inline-block border border-stone-200 text-xs">
                <span className="text-stone-500 block text-[10px] uppercase font-bold">Código de pedido:</span>
                <strong className="font-mono text-stone-900 font-bold text-sm">{createdOrderId}</strong>
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-xs transition shadow-sm cursor-pointer"
                >
                  Ver mis recompensas canjeadas
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
