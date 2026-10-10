import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { UserProfile, Gender, ActivityLevel, Goal, TrainingGoalType } from '../types';
import { RemindersSettingsModal } from '../components/RemindersSettingsModal';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { PersonalAvatar3D } from '../components/PersonalAvatar3D';
import { VITALIA_REWARDS_CATALOG } from '../data/rewardsData';
import { SUPPORT_EMAIL } from '../config/appConfig';
import { 
  User, 
  Target, 
  Scale, 
  HeartPulse, 
  Flame, 
  Check, 
  AlertCircle, 
  RotateCcw, 
  Sparkles, 
  Info, 
  Crown, 
  Bell, 
  Award, 
  Calendar, 
  ShieldCheck, 
  ArrowRight,
  RefreshCw,
  Mail,
  Fingerprint,
  Gift,
  HelpCircle,
  FileText,
  Dumbbell,
  Volume2,
  UserCheck
} from 'lucide-react';
import { speakCoachReply, stopCoachSpeech } from '../utils/coachVoice';

export const ProfileScreen: React.FC = () => {
  const {
    userProfile,
    userAccount,
    isPro,
    setIsSubscriptionModalOpen,
    setIsManageSubscriptionOpen,
    restorePurchases,
    dailyMissions,
    claimMission,
    bmr,
    baseTdee,
    targetCalories,
    targetMacros,
    setIsEditProfileOpen,
    resetUserData,
    setActiveScreen,
    setIsAvatarCustomizerOpen,
    setIsHelpModalOpen,
    trainingGoal,
    setTrainingGoal,
    updateProfile,
  } = useVitalia();

  const activeCoachGender: 'male' | 'female' = userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male');
  const isFemaleCoach = activeCoachGender === 'female';
  const [isPlayingCoachVoice, setIsPlayingCoachVoice] = useState(false);

  const handleToggleCoach = (gender: 'male' | 'female') => {
    updateProfile({ preferredCoach: gender });
  };

  const handleTestVoice = () => {
    stopCoachSpeech();
    setIsPlayingCoachVoice(true);
    const speech = isFemaleCoach
      ? '¡Hola! Soy Elena, tu entrenadora personal en Vitalia. Con disciplina y técnica perfecta lograremos cada meta.'
      : '¡Hola! Soy Alex, tu entrenador personal en Vitalia. Vamos con todo a superar tu rendimiento día a día.';
    speakCoachReply(speech, activeCoachGender, undefined, () => setIsPlayingCoachVoice(false));
  };

  const [isRemindersModalOpen, setIsRemindersModalOpen] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);

  const handleRestore = async () => {
    setIsRestoring(true);
    setRestoreNotice(null);
    const success = await restorePurchases();
    setIsRestoring(false);
    if (success) {
      setRestoreNotice('¡Suscripción PRO restaurada con éxito!');
    } else {
      setRestoreNotice('No se encontraron compras previas activas.');
    }
  };

  const renewalDateFormatted = userAccount.renewsAt
    ? new Date(userAccount.renewsAt).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Próximo periodo';

  const isCancelled = userAccount.subscriptionStatus === 'PRO_CANCELLED';

  // Level progress calculation (e.g. 500 XP brackets)
  const currentLevelXp = userAccount.xp % 500;
  const levelProgressPercent = Math.min(100, Math.round((currentLevelXp / 500) * 100));

  // Next physical reward calculation
  const currentPoints = userAccount.vitaliaPoints || 0;
  const nextReward = VITALIA_REWARDS_CATALOG.find(
    (r) => r.category === 'puntos' && (r.requiredPoints || 0) > currentPoints
  ) || VITALIA_REWARDS_CATALOG[2]; // default to bottle or next

  const pointsToNext = Math.max(0, (nextReward.requiredPoints || 100) - currentPoints);

  const trainingGoalsList: Array<{ id: TrainingGoalType; label: string; desc: string }> = [
    { id: 'fuerza', label: '💪 FUERZA', desc: 'Sobrecarga progresiva y levantamiento pesado' },
    { id: 'hipertrofia', label: '🏋️ HIPERTROFIA', desc: 'Máximo desarrollo y tono muscular' },
    { id: 'perdida_grasa', label: '🔥 PÉRDIDA DE GRASA', desc: 'Déficit eficiente con alta retención magra' },
    { id: 'rendimiento', label: '🏃 RENDIMIENTO', desc: 'Potencia atlética, resistencia y movilidad' },
    { id: 'mixto', label: '⚡ MIXTO', desc: 'Equilibrio funcional 360°' },
  ];

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title & Edit Profile Button */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
            {userProfile.name ? `Perfil de ${userProfile.name}` : 'Perfil y Cuenta'}
          </h1>
          <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
            Nivel {userAccount.level} • {userAccount.levelTitle || 'PRINCIPIANTE'} • {userAccount.xp} XP
          </p>
        </div>

        <button
          onClick={() => setIsEditProfileOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
        >
          <User className="w-3.5 h-3.5" />
          <span>Editar perfil</span>
        </button>
      </div>

      {/* 1. AVATAR PERSONAL 3D & PROGRESO DEL ATLETA */}
      <div className="bg-gradient-to-br from-white via-white to-[#F5F8F6] rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          
          {/* Avatar Canvas Interactive Viewport */}
          <div className="shrink-0">
            <PersonalAvatar3D
              customization={userAccount.avatarCustomization}
              level={userAccount.level}
              levelTitle={userAccount.levelTitle}
              streak={userAccount.streak}
              interactive={true}
              size="lg"
              onClick={() => setIsAvatarCustomizerOpen(true)}
            />
          </div>

          {/* Athlete Stats & XP Bar */}
          <div className="flex-1 w-full space-y-4 text-center sm:text-left">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#2D5A43] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                RANGO: {userAccount.levelTitle || 'PRINCIPIANTE'}
              </span>
              <h2 className="text-2xl font-black font-heading text-stone-900 mt-1">
                {userProfile.name || 'Atleta VITALIA'}
              </h2>
              <p className="text-xs text-stone-500">
                Nivel {userAccount.level} • Constancia en {userProfile.trainingDaysPerWeek || 4} días semanales
              </p>
            </div>

            {/* XP Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700">Experiencia (XP)</span>
                <span className="font-extrabold text-[#2D5A43]">
                  {currentLevelXp} / 500 XP
                </span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-[#1E3A2F] rounded-full transition-all duration-700"
                  style={{ width: `${levelProgressPercent}%` }}
                />
              </div>
              <span className="text-[10px] text-stone-400 block">
                Total acumulado: {userAccount.xp.toLocaleString('es-ES')} XP
              </span>
            </div>

            {/* Quick Action: Personalizar Avatar */}
            <button
              onClick={() => setIsAvatarCustomizerOpen(true)}
              className="w-full sm:w-auto px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Personalizar Ropa y Pose 3D</span>
            </button>
          </div>
        </div>

        {/* 3 Separate Systems Grid: RACHA, PUNTOS, MEJOR RACHA */}
        <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-stone-100 text-center">
          <div className="bg-[#FAF9F7] p-3 rounded-2xl border border-stone-200/60">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
              Racha Actual
            </span>
            <div className="text-xl sm:text-2xl font-black font-heading text-orange-600 mt-0.5">
              🔥 {userAccount.streak || 1}d
            </div>
            <span className="text-[10px] text-stone-500">Sin fallar</span>
          </div>

          <div className="bg-[#FAF9F7] p-3 rounded-2xl border border-stone-200/60">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
              Mejor Racha
            </span>
            <div className="text-xl sm:text-2xl font-black font-heading text-stone-800 mt-0.5">
              🏆 {userAccount.bestStreak || userAccount.streak || 1}d
            </div>
            <span className="text-[10px] text-stone-500">Récord personal</span>
          </div>

          <div className="bg-[#FAF9F7] p-3 rounded-2xl border border-stone-200/60">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
              Puntos Vitalia
            </span>
            <div className="text-xl sm:text-2xl font-black font-heading text-amber-600 mt-0.5">
              🪙 {userAccount.vitaliaPoints || 0}
            </div>
            <span className="text-[10px] text-stone-500">Para premios</span>
          </div>
        </div>

        {/* Physical Rewards Progress Card & Button */}
        <div className="bg-gradient-to-r from-amber-50 to-[#FAF8F5] p-4.5 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200/80 text-amber-900 flex items-center justify-center text-xl shrink-0">
              🎁
            </div>
            <div className="text-xs">
              <span className="font-extrabold text-amber-950 uppercase tracking-wider text-[10px] block">
                Merchandising Físico Oficial
              </span>
              <p className="font-bold text-stone-800">
                {pointsToNext === 0
                  ? `¡Tienes suficientes puntos para canjear la ${nextReward.title}!`
                  : `Te faltan ${pointsToNext} puntos para la ${nextReward.title}.`}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveScreen('recompensas')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Gift className="w-4 h-4 text-amber-300" />
            <span>VER RECOMPENSAS</span>
          </button>
        </div>
      </div>

      {/* 2. OBJETIVO DE ENTRENAMIENTO PRO */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#2D5A43]" />
            <h3 className="text-sm font-bold font-heading text-[#181C1A] uppercase tracking-wider">
              Objetivo de Entrenamiento
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-stone-400">
            Ajusta series y descansos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {trainingGoalsList.map((g) => {
            const isSelected = trainingGoal === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setTrainingGoal(g.id)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-50/70 border-[#2D5A43] shadow-xs'
                    : 'bg-[#FAF9F7] border-stone-200 hover:border-stone-300'
                }`}
              >
                <div>
                  <strong className="text-xs font-bold text-stone-900 block">{g.label}</strong>
                  <span className="text-[10px] text-stone-500">{g.desc}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#2D5A43]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ESTADO DE SUSCRIPCIÓN (Requested in prompt) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              Plan actual
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              {isPro ? (
                <span className="text-base sm:text-lg font-black font-heading text-[#2D5A43] flex items-center gap-1.5">
                  <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <span>VITALIA PRO</span>
                </span>
              ) : (
                <span className="text-base sm:text-lg font-bold font-heading text-stone-800">
                  GRATIS
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            {isPro ? (
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                {userAccount.isTrialActive ? 'Prueba 7 días' : 'Activo'}
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                Plan Básico
              </span>
            )}
          </div>
        </div>

        {/* PRO Details or Upgrade CTA */}
        {isPro ? (
          <div className="space-y-3">
            <div className="space-y-1 text-xs text-stone-600">
              {isCancelled ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs">
                  <strong>Tu suscripción seguirá activa hasta {renewalDateFormatted}.</strong>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-2xl text-xs text-emerald-950 space-y-0.5">
                  <p className="font-bold flex items-center gap-1.5 text-[#2D5A43]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Tu suscripción está activa.</span>
                  </p>
                  <p className="text-[11px] text-stone-600">
                    Próxima renovación: <strong>{renewalDateFormatted}</strong> ({userAccount.billingCycle === 'annual' ? 'Anual 79,99 €/año' : 'Mensual 9,99 €/mes'})
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsManageSubscriptionOpen(true)}
              className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition text-center cursor-pointer"
            >
              Gestionar suscripción
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-stone-600 leading-relaxed">
              Disfrutas del plan básico. Desbloquea el entrenador IA, análisis de comida por fotografía, modelos 3D avanzados y estadísticas predictivas con <strong>VITALIA PRO</strong>.
            </p>

            <button
              onClick={() => setIsSubscriptionModalOpen(true)}
              className="w-full py-3 bg-[#2D5A43] text-white rounded-2xl text-xs sm:text-sm font-bold hover:bg-[#234735] transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Desbloquear VITALIA PRO (7 días gratis)</span>
            </button>

            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={handleRestore}
                disabled={isRestoring}
                className="text-[11px] text-stone-500 hover:text-stone-800 underline inline-flex items-center gap-1 cursor-pointer"
              >
                {isRestoring ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>Restaurar compra previa</span>
              </button>
              {restoreNotice && (
                <p className="text-[11px] text-emerald-800 mt-1 font-medium">{restoreNotice}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3.5 ENTRENADOR VIRTUAL ASIGNADO & VOZ (VITALIA COACH) */}
      <div className="bg-gradient-to-br from-[#121915] via-[#0E1511] to-[#0A0F0D] rounded-3xl p-5 sm:p-6 border border-[#00E599]/30 text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#00E599]/15 text-[#00E599] flex items-center justify-center border border-[#00E599]/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-heading text-white">Tu Entrenador Virtual</h3>
              <p className="text-[11px] text-stone-400">
                Asignado por defecto según tu género ({userProfile.gender === 'female' ? 'Femenino' : 'Masculino'}) o configurable a tu elección
              </p>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#00E599]/15 text-[#00E599] border border-[#00E599]/30">
            {isFemaleCoach ? 'Coach Elena (Mujer)' : 'Coach Alex (Hombre)'}
          </span>
        </div>

        {/* Coach Details & Switch */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative shrink-0">
            <img 
              src={isFemaleCoach ? '/src/assets/images/coach_elena_hero_1791622064581.jpg' : '/src/assets/images/coach_alex_hero_1791588316905.jpg'} 
              alt={isFemaleCoach ? 'Coach Elena' : 'Coach Alex'}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-[#00E599]/40 shadow-lg"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#00E599] border-2 border-[#121915] shadow-xs" />
          </div>

          <div className="flex-1 w-full space-y-2 text-center sm:text-left">
            <div>
              <h4 className="text-base font-extrabold text-white flex items-center justify-center sm:justify-start gap-1.5">
                <span>{isFemaleCoach ? 'Coach Elena' : 'Coach Alex'}</span>
                <span className="text-[#00E599] text-xs font-semibold">• Voz natural española</span>
              </h4>
              <p className="text-xs text-stone-300">
                {isFemaleCoach 
                  ? 'Entrenadora atlética con presencia cercana, técnica precisa y voz femenina cálida y motivadora.'
                  : 'Entrenador atlético de alta energía, exigencia inteligente y voz masculina directa y cercana.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              {/* Test voice */}
              <button
                type="button"
                onClick={handleTestVoice}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 border border-white/15 cursor-pointer"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isPlayingCoachVoice ? 'text-[#00E599] animate-pulse' : 'text-stone-300'}`} />
                <span>{isPlayingCoachVoice ? 'Reproduciendo voz...' : 'Escuchar voz'}</span>
              </button>

              {/* Switch coach */}
              <button
                type="button"
                onClick={() => handleToggleCoach(isFemaleCoach ? 'male' : 'female')}
                className="px-3 py-1.5 rounded-xl bg-[#00E599]/20 hover:bg-[#00E599]/30 text-[#00E599] text-xs font-bold transition flex items-center gap-1.5 border border-[#00E599]/40 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Cambiar a {isFemaleCoach ? 'Coach Alex (Hombre)' : 'Coach Elena (Mujer)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. RECORDATORIOS Y NOTIFICACIONES LOCALES */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E8F0EB] text-[#2D5A43] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold font-heading text-[#181C1A]">
              Recordatorios y Notificaciones
            </h4>
            <p className="text-xs text-stone-500">
              Avisos locales para hidratación, comida y actividad
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsRemindersModalOpen(true)}
          className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition cursor-pointer"
        >
          Configurar
        </button>
      </div>

      {/* 5. INSTALACIÓN DE APLICACIÓN PWA / MÓVIL */}
      <PWAInstallBanner compact={true} />

      {/* 6. DATOS PERSONALES Y PARÁMETROS DEL USUARIO */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-[#1E3A2F] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-heading text-[#181C1A]">Parámetros biométricos</h3>
              <p className="text-[11px] text-stone-500">Configuración personalizada de tu plan</p>
            </div>
          </div>

          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
          >
            Editar datos
          </button>
        </div>

        {/* 8 Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Nombre</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5 truncate">
              {userProfile.name || 'Sin nombre'}
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Objetivo</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5">
              {userProfile.goal === 'gain_muscle' && '💪 Ganar músculo'}
              {userProfile.goal === 'lose_fat' && '🔥 Perder grasa'}
              {userProfile.goal === 'fitness' && '⚡ Condición física'}
              {userProfile.goal === 'maintain' && '⚖️ Mantenerme'}
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Nivel</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5">
              {userProfile.fitnessLevel || 'Principiante'}
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Peso</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5">
              {userProfile.weight} kg
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Altura</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5">
              {userProfile.height} cm
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Días / sem</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5">
              {userProfile.trainingDaysPerWeek || 4} días
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Tipo sesión</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5 capitalize">
              {userProfile.workoutPreference || 'Mixto'}
            </strong>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9F7] border border-stone-200/70">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Ubicación</span>
            <strong className="text-stone-900 text-sm font-bold block mt-0.5 capitalize">
              {userProfile.workoutLocation === 'gym' ? 'Gimnasio' : userProfile.workoutLocation === 'casa' ? 'Casa' : 'Ambos'}
            </strong>
          </div>
        </div>
      </div>

      {/* 7. AYUDA, SOPORTE Y TÉRMINOS LEGALES */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
          Soporte y Normativa Legal
        </h3>

        <div className="space-y-2">
          {/* Help button */}
          <button
            onClick={() => setIsHelpModalOpen(true)}
            className="w-full p-3.5 rounded-2xl bg-stone-50 hover:bg-stone-100 transition flex items-center justify-between text-xs font-bold text-stone-800 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-[#2D5A43]" />
              <span>Ayuda y Contacto de Soporte</span>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400" />
          </button>

          {/* Privacy */}
          <button
            onClick={() => setActiveScreen('privacy')}
            className="w-full p-3.5 rounded-2xl bg-stone-50 hover:bg-stone-100 transition flex items-center justify-between text-xs font-bold text-stone-800 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#2D5A43]" />
              <span>Política de Privacidad (/privacy)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400" />
          </button>

          {/* Terms */}
          <button
            onClick={() => setActiveScreen('terms')}
            className="w-full p-3.5 rounded-2xl bg-stone-50 hover:bg-stone-100 transition flex items-center justify-between text-xs font-bold text-stone-800 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-[#2D5A43]" />
              <span>Términos de Servicio (/terms)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-400" />
          </button>
        </div>

        <div className="pt-2 text-center text-[11px] text-stone-400">
          Contacto oficial: <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#2D5A43] underline font-semibold">{SUPPORT_EMAIL}</a>
        </div>
      </div>

      {/* Reset Account & Profile */}
      <div className="pt-1 text-center">
        <button
          onClick={resetUserData}
          className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-700 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer perfil y reiniciar onboarding</span>
        </button>
      </div>

      {/* Reminders Modal */}
      <RemindersSettingsModal
        isOpen={isRemindersModalOpen}
        onClose={() => setIsRemindersModalOpen(false)}
      />

    </div>
  );
};
