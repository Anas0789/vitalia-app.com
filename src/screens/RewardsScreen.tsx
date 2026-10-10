import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { VITALIA_REWARDS_CATALOG } from '../data/rewardsData';
import { VitaliaReward } from '../types';
import { RewardProductMockup } from '../components/RewardProductMockup';
import { RewardRedemptionModal } from '../components/RewardRedemptionModal';
import { MyRewardsModal } from '../components/MyRewardsModal';
import { 
  Gift, 
  Flame, 
  Coins, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  Package, 
  HelpCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';

export const RewardsScreen: React.FC = () => {
  const { userAccount, setActiveScreen } = useVitalia();

  const [activeFilter, setActiveFilter] = useState<'all' | 'puntos' | 'racha'>('all');
  const [selectedReward, setSelectedReward] = useState<VitaliaReward | null>(null);
  const [isRedemptionOpen, setIsRedemptionOpen] = useState(false);
  const [isMyRewardsOpen, setIsMyRewardsOpen] = useState(false);

  const currentPoints = userAccount.vitaliaPoints || 0;
  const currentStreak = userAccount.streak || 0;
  const redeemedOrders = userAccount.redeemedRewards || [];

  // Filter rewards
  const displayedRewards = VITALIA_REWARDS_CATALOG.filter((r) => {
    if (activeFilter === 'puntos') return r.category === 'puntos';
    if (activeFilter === 'racha') return r.category === 'racha';
    return true;
  });

  // Calculate next achievable reward
  const nextPointReward = VITALIA_REWARDS_CATALOG.find(
    (r) => r.category === 'puntos' && (r.requiredPoints || 0) > currentPoints
  );
  const nextStreakReward = VITALIA_REWARDS_CATALOG.find(
    (r) => r.category === 'racha' && (r.requiredStreakDays || 0) > currentStreak
  );

  const handleCardClick = (reward: VitaliaReward) => {
    setSelectedReward(reward);
    setIsRedemptionOpen(true);
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      
      {/* 1. Header Bar with Currency & Streak Totals */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#2D5A43] flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5" />
            <span>Merchandising & Recompensas Oficiales</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#181C1A] mt-1">
            Premios VITALIA
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Convierte tu disciplina diaria en productos deportivos reales
          </p>
        </div>

        {/* My Orders Button */}
        <button
          onClick={() => setIsMyRewardsOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 hover:border-[#2D5A43] text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
        >
          <Package className="w-4 h-4 text-[#2D5A43]" />
          <span>Mis Pedidos ({redeemedOrders.length})</span>
        </button>
      </div>

      {/* 2. Highlight Cards: PUNTOS DISPONIBLES & RACHA ACTUAL */}
      <div className="grid grid-cols-2 gap-3">
        {/* Puntos Vitalia */}
        <div className="bg-gradient-to-br from-white to-[#FAF8F5] p-4.5 rounded-3xl border border-amber-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-800">
              Puntos VITALIA
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm shadow-2xs">
              🪙
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-3xl sm:text-4xl font-black font-heading text-[#181C1A]">
              {currentPoints.toLocaleString('es-ES')}
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5 font-medium">
              Canjeables por equipamiento
            </p>
          </div>
        </div>

        {/* Racha Actual */}
        <div className="bg-gradient-to-br from-white to-[#F5F8F6] p-4.5 rounded-3xl border border-emerald-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#1E3A2F]">
              Racha de Constancia
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#1E3A2F] flex items-center justify-center font-bold text-sm shadow-2xs">
              🔥
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-3xl sm:text-4xl font-black font-heading text-[#181C1A]">
              {currentStreak} <span className="text-sm font-bold text-stone-500">días</span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5 font-medium">
              Mejor racha: {userAccount.bestStreak || currentStreak} días
            </p>
          </div>
        </div>
      </div>

      {/* 3. Next Milestone Motivation Banner */}
      {(nextPointReward || nextStreakReward) && (
        <div className="bg-gradient-to-r from-[#142820] to-[#1E3A2F] text-white p-4.5 rounded-3xl shadow-md border border-emerald-800/40 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
              Próximo Desbloqueo
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              {nextPointReward && (
                <p className="text-sm font-bold text-white">
                  Te faltan <span className="text-amber-400 font-extrabold">{nextPointReward.requiredPoints! - currentPoints} puntos</span> para desbloquear la <strong>{nextPointReward.title}</strong>.
                </p>
              )}
              {nextStreakReward && (
                <p className="text-xs text-stone-300 mt-0.5">
                  🔥 Y a solo {nextStreakReward.requiredStreakDays! - currentStreak} días de racha para el hito {nextStreakReward.title}.
                </p>
              )}
            </div>

            {nextPointReward && (
              <div className="w-full sm:w-40 h-2 bg-emerald-950/70 rounded-full overflow-hidden shrink-0 border border-emerald-700/50">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.round((currentPoints / nextPointReward.requiredPoints!) * 100))}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Filter Tabs */}
      <div className="flex items-center justify-between gap-2 pb-1 border-b border-stone-200/70">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'Todos los Premios' },
            { id: 'puntos', label: '🪙 Por Puntos' },
            { id: 'racha', label: '🔥 Por Racha' },
          ].map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E3A2F] text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-semibold text-stone-400">
          {displayedRewards.length} productos
        </span>
      </div>

      {/* 5. Large Cards Grid for Rewards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {displayedRewards.map((reward) => {
          const isPointsCat = reward.category === 'puntos';
          const pointsReq = reward.requiredPoints || 0;
          const streakReq = reward.requiredStreakDays || 0;

          // Check if already redeemed
          const alreadyRedeemed = redeemedOrders.some((o) => o.rewardId === reward.id);

          // Check if eligible
          const isEligible = isPointsCat
            ? currentPoints >= pointsReq
            : currentStreak >= streakReq || (userAccount.bestStreak || 0) >= streakReq;

          // Progress calculation
          const progressPercent = isPointsCat
            ? Math.min(100, Math.round((currentPoints / pointsReq) * 100))
            : Math.min(100, Math.round((currentStreak / streakReq) * 100));

          return (
            <div
              key={reward.id}
              onClick={() => handleCardClick(reward)}
              className={`bg-white rounded-3xl p-5 border transition cursor-pointer relative flex flex-col justify-between group shadow-xs hover:shadow-md ${
                alreadyRedeemed
                  ? 'border-emerald-300/80 bg-emerald-50/20'
                  : isEligible
                  ? 'border-[#2D5A43] hover:border-[#1E3A2F]'
                  : 'border-stone-200/90 hover:border-stone-300'
              }`}
            >
              {/* Top Tag & Status Badge */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-full">
                  {reward.tag || (isPointsCat ? 'Puntos' : 'Racha')}
                </span>

                {alreadyRedeemed ? (
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-[#1E3A2F] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    CANJEADO
                  </span>
                ) : isEligible ? (
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Unlock className="w-3 h-3" />
                    DISPONIBLE
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-400 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    BLOQUEADO
                  </span>
                )}
              </div>

              {/* Product Mockup */}
              <div className="w-full h-44 mb-3 rounded-2xl overflow-hidden group-hover:scale-102 transition duration-300">
                <RewardProductMockup type={reward.imageType} className="w-full h-full" />
              </div>

              {/* Content info */}
              <div className="space-y-1.5 flex-1">
                <h3 className="text-base font-black font-heading text-stone-900 group-hover:text-[#2D5A43] transition">
                  {reward.title}
                </h3>
                <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                  {reward.subtitle}
                </p>
              </div>

              {/* Requirements & Progress Footer */}
              <div className="mt-4 pt-3 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-500">Requisito:</span>
                  {isPointsCat ? (
                    <strong className="font-black text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      🪙 {pointsReq} Puntos
                    </strong>
                  ) : (
                    <strong className="font-black text-[#1E3A2F] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      🔥 {streakReq} Días de racha
                    </strong>
                  )}
                </div>

                {/* Progress bar */}
                {!alreadyRedeemed && (
                  <div className="space-y-1">
                    <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isEligible ? 'bg-[#2D5A43]' : 'bg-stone-400'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-stone-400 font-medium">
                      <span>{isPointsCat ? `${currentPoints} / ${pointsReq} pts` : `${currentStreak} / ${streakReq} días`}</span>
                      <span>{progressPercent}%</span>
                    </div>
                  </div>
                )}

                {/* Card Button */}
                <button
                  type="button"
                  className={`w-full mt-2 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    alreadyRedeemed
                      ? 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      : isEligible
                      ? 'bg-[#1E3A2F] text-white hover:bg-[#2D5A43] shadow-xs active:scale-98'
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  {alreadyRedeemed ? (
                    <span>Ver detalles de pedido</span>
                  ) : isEligible ? (
                    <>
                      <Gift className="w-3.5 h-3.5" />
                      <span>CANJEAR RECOMPENSA</span>
                    </>
                  ) : (
                    <span>Ver especificaciones</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 6. Physical Guarantee & Transparency Footer */}
      <div className="bg-[#FAF9F7] rounded-3xl p-5 border border-stone-200/80 text-xs text-stone-600 space-y-2">
        <div className="flex items-center gap-2 font-bold text-stone-900">
          <ShieldCheck className="w-4 h-4 text-[#2D5A43]" />
          <span>Garantía de Calidad VITALIA Athletic Gear</span>
        </div>
        <p className="leading-relaxed text-[11px] text-stone-500">
          Todas las prendas y accesorios físicos son producidos con materiales técnicos de primera calidad. Los envíos se preparan y despachan según disponibilidad tras la confirmación de canje. La arquitectura de pedidos registra cada hito con trazabilidad completa.
        </p>
      </div>

      {/* Modals */}
      <RewardRedemptionModal
        reward={selectedReward}
        isOpen={isRedemptionOpen}
        onClose={() => setIsRedemptionOpen(false)}
        onSuccess={() => {
          setIsRedemptionOpen(false);
          setIsMyRewardsOpen(true);
        }}
      />

      <MyRewardsModal
        isOpen={isMyRewardsOpen}
        onClose={() => setIsMyRewardsOpen(false)}
        onOpenStore={() => setIsMyRewardsOpen(false)}
      />

    </div>
  );
};
