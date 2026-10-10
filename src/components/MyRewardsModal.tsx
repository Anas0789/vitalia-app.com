import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  X, 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  MapPin, 
  Calendar,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { RewardStatus } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenStore: () => void;
}

export const MyRewardsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenStore,
}) => {
  const { userAccount } = useVitalia();

  if (!isOpen) return null;

  const orders = userAccount.redeemedRewards || [];

  const getStatusBadge = (status: RewardStatus) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-[#1E3A2F] px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Entregado
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Truck className="w-3 h-3 text-blue-600" />
            Enviado
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            En preparación
          </span>
        );
      case 'CLAIMED':
      case 'PENDING':
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Package className="w-3 h-3 text-stone-500" />
            Registrado
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="w-full sm:max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#2D5A43]" />
              <span>Mis Recompensas Físicas</span>
            </h3>
            <p className="text-xs text-stone-500">
              Historial de productos canjeados y estado del pedido
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {orders.length === 0 ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-stone-100 text-stone-400 mx-auto flex items-center justify-center">
                <Package className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-stone-900">
                  Sin recompensas canjeadas todavía
                </h4>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Entrena, cumple tus misiones y mantén tu racha para acumular Puntos VITALIA y desbloquear productos físicos reales.
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenStore();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1E3A2F] text-white text-xs font-bold hover:bg-[#2D5A43] transition shadow-xs cursor-pointer"
              >
                Explorar catálogo de premios
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {orders.map((ord) => {
                const dateFormatted = new Date(ord.date).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });

                return (
                  <div
                    key={ord.orderId}
                    className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-stone-400 block">
                          REF: {ord.orderId}
                        </span>
                        <h4 className="text-sm font-extrabold text-stone-900 mt-0.5">
                          {ord.rewardName}
                        </h4>
                      </div>
                      {getStatusBadge(ord.status)}
                    </div>

                    {/* Timeline status indicator */}
                    <div className="p-3 bg-[#FAF9F7] rounded-xl border border-stone-100 text-xs space-y-2">
                      <div className="flex items-center justify-between text-stone-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-stone-400" />
                          <span>Fecha de solicitud:</span>
                        </span>
                        <strong className="text-stone-800">{dateFormatted}</strong>
                      </div>

                      {ord.pointsSpent > 0 && (
                        <div className="flex items-center justify-between text-stone-500">
                          <span>Puntos utilizados:</span>
                          <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.2 rounded">
                            🪙 {ord.pointsSpent} pts
                          </span>
                        </div>
                      )}

                      {ord.shippingDetails && (
                        <div className="pt-1.5 border-t border-stone-200/60 text-[11px] text-stone-600 space-y-0.5">
                          <div className="flex items-center gap-1 font-semibold text-stone-700">
                            <MapPin className="w-3 h-3 text-[#2D5A43]" />
                            <span>Envío a: {ord.shippingDetails.fullName}</span>
                          </div>
                          <p className="text-stone-500 pl-4">
                            {ord.shippingDetails.address}, {ord.shippingDetails.city} ({ord.shippingDetails.postalCode})
                            {ord.shippingDetails.size ? ` • Talla: ${ord.shippingDetails.size}` : ''}
                          </p>
                        </div>
                      )}

                      {ord.trackingNumber && (
                        <div className="pt-1.5 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                          <span className="text-stone-400">Localizador de seguimiento:</span>
                          <span className="font-mono font-bold text-[#1E3A2F] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {ord.trackingNumber}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span>Envío gestionado por la logística oficial de VITALIA</span>
          <button
            onClick={onClose}
            className="font-bold text-stone-800 hover:text-stone-900 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
