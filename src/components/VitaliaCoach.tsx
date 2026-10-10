import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Mic, 
  RotateCcw,
  Square,
  Activity,
  Flame,
  Dumbbell
} from 'lucide-react';

export type CoachVisualState = 
  | 'greeting' 
  | 'speaking' 
  | 'listening' 
  | 'celebrating' 
  | 'motivating'
  | 'workout' 
  | 'explaining'
  | 'resting'
  | 'benchpress'
  | 'squat'
  | 'pushdown'
  | 'deadlift'
  | 'curl';

export interface VitaliaCoachProps {
  state?: CoachVisualState;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  speechBubbleText?: string;
  isSpeaking?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
  showStatusPill?: boolean;
  showSpeechBubble?: boolean;
  interactive?: boolean;
  className?: string;
  coachGender?: 'male' | 'female';
  onVoiceToggle?: () => void;
  onRepeatVoice?: () => void;
  onStopVoice?: () => void;
  isVoiceMuted?: boolean;
  onClick?: () => void;
  visemeIntensity?: number; // 0 to 1 for live lip-sync animation
}

export const VitaliaCoach: React.FC<VitaliaCoachProps> = ({
  state = 'greeting',
  size = 'md',
  speechBubbleText,
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  showStatusPill = true,
  showSpeechBubble = false,
  interactive = false,
  className = '',
  coachGender = 'male',
  onVoiceToggle,
  onRepeatVoice,
  onStopVoice,
  isVoiceMuted = false,
  onClick,
  visemeIntensity = 0,
}) => {
  const [internalViseme, setInternalViseme] = useState(0);

  // Fallback rhythmic lip-sync & speech wave when speaking
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isSpeaking) {
      interval = setInterval(() => {
        setInternalViseme(0.3 + Math.random() * 0.7);
      }, 140);
    } else {
      setInternalViseme(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSpeaking]);

  const activeViseme = visemeIntensity > 0 ? visemeIntensity : internalViseme;
  const isFemale = coachGender === 'female';
  const coachDisplayName = isFemale ? 'Elena' : 'Alex';
  const coachBadgeTitle = isFemale ? 'COACH ELENA' : 'COACH ALEX';

  // Asset selection based on visual state and coach gender
  const getImageForState = () => {
    if (isFemale) {
      switch (state) {
        case 'speaking':
        case 'explaining':
          return '/src/assets/images/coach_elena_speaking_1791622077906.jpg';
        case 'listening':
          return '/src/assets/images/coach_elena_listen_1791622095939.jpg';
        case 'celebrating':
        case 'motivating':
          return '/src/assets/images/coach_elena_cheer_1791622168559.jpg';
        case 'squat':
        case 'workout':
        case 'deadlift':
        case 'benchpress':
        case 'curl':
        case 'pushdown':
          return '/src/assets/images/coach_elena_squat_1791622136219.jpg';
        case 'resting':
        case 'greeting':
        default:
          return '/src/assets/images/coach_elena_hero_1791622064581.jpg';
      }
    }

    // Male (Alex) photorealistic assets
    switch (state) {
      case 'speaking':
      case 'explaining':
        return '/src/assets/images/coach_alex_speaking_1791588330530.jpg';
      case 'listening':
        return '/src/assets/images/coach_listening_1791553806882.jpg';
      case 'celebrating':
        return '/src/assets/images/coach_celebrating_1791553817891.jpg';
      case 'benchpress':
        return '/src/assets/images/coach_alex_benchpress_1791588339839.jpg';
      case 'squat':
        return '/src/assets/images/coach_alex_squat_1791588350175.jpg';
      case 'pushdown':
        return '/src/assets/images/coach_alex_pushdown_1791588360033.jpg';
      case 'deadlift':
        return '/src/assets/images/coach_alex_deadlift_1791588934058.jpg';
      case 'curl':
        return '/src/assets/images/coach_alex_curl_1791588947489.jpg';
      case 'workout':
        return '/src/assets/images/coach_alex_deadlift_1791588934058.jpg';
      case 'resting':
        return '/src/assets/images/coach_greeting_1791553786428.jpg';
      case 'motivating':
      case 'greeting':
      default:
        return '/src/assets/images/coach_alex_hero_1791588316905.jpg';
    }
  };

  const imageSrc = getImageForState();

  // Status text & color with turquoise / emerald accents
  let statusText = 'En línea';
  let statusDotClass = 'bg-[#00E599] shadow-[0_0_8px_#00E599]';
  
  if (isListening) {
    statusText = 'Escuchando tu voz...';
    statusDotClass = 'bg-rose-500 shadow-[0_0_10px_#f43f5e] animate-pulse';
  } else if (isThinking) {
    statusText = 'Analizando tu plan...';
    statusDotClass = 'bg-[#00F0FF] shadow-[0_0_10px_#00F0FF] animate-pulse';
  } else if (isSpeaking) {
    statusText = 'Hablando contigo';
    statusDotClass = 'bg-[#00E599] shadow-[0_0_10px_#00E599] animate-pulse';
  } else if (state === 'celebrating') {
    statusText = '¡Entrenamiento completado!';
    statusDotClass = 'bg-amber-400 shadow-[0_0_8px_#fbbf24]';
  } else if (state === 'workout' || state === 'benchpress' || state === 'squat' || state === 'pushdown' || state === 'deadlift' || state === 'curl') {
    statusText = 'Demostración de técnica';
    statusDotClass = 'bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]';
  } else if (state === 'resting') {
    statusText = 'Recuperación activa';
    statusDotClass = 'bg-emerald-400';
  } else if (state === 'motivating') {
    statusText = 'Modo disciplina';
    statusDotClass = 'bg-orange-500 shadow-[0_0_8px_#f97316]';
  }

  // Size configurations
  const sizeClasses = {
    sm: {
      wrapper: 'w-16 h-16 sm:w-20 sm:h-20',
      img: 'w-full h-full object-cover rounded-2xl',
      bubble: 'text-xs max-w-xs',
    },
    md: {
      wrapper: 'w-28 h-28 sm:w-36 sm:h-36',
      img: 'w-full h-full object-cover rounded-3xl',
      bubble: 'text-xs sm:text-sm max-w-sm',
    },
    lg: {
      wrapper: 'w-44 h-44 sm:w-56 sm:h-56',
      img: 'w-full h-full object-cover rounded-[32px]',
      bubble: 'text-xs sm:text-sm max-w-md',
    },
    hero: {
      wrapper: 'w-full max-w-[340px] aspect-square sm:max-w-[400px]',
      img: 'w-full h-full object-cover rounded-[36px]',
      bubble: 'text-sm max-w-md',
    },
  }[size];

  return (
    <div 
      className={`relative flex flex-col items-center select-none ${className}`}
      onClick={onClick}
    >
      {/* Speech Bubble / Subtitles (if requested or active) */}
      {showSpeechBubble && speechBubbleText && (
        <div className="w-full mb-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="relative bg-[#0F1713]/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#00E599]/25 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#00E599] bg-[#00E599]/10 px-2.5 py-0.5 rounded-full border border-[#00E599]/30">
                  VITALIA COACH
                </span>
                <span className="text-[11px] text-stone-400 font-medium">Alex • Entrenador Personal</span>
              </div>

              {/* Subtitle action buttons: Repeat & Mute & Stop */}
              <div className="flex items-center gap-1">
                {isSpeaking && onStopVoice && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStopVoice();
                    }}
                    className="p-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition cursor-pointer"
                    title="Detener voz"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                )}

                {onRepeatVoice && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRepeatVoice();
                    }}
                    className="p-1.5 rounded-full bg-stone-800 text-stone-300 border border-white/10 hover:text-white hover:bg-stone-700 transition cursor-pointer"
                    title="Repetir mensaje con voz"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                {onVoiceToggle && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onVoiceToggle();
                    }}
                    className={`p-1.5 rounded-full border transition cursor-pointer ${
                      isVoiceMuted 
                        ? 'bg-black/50 text-stone-400 border-white/10 hover:text-white' 
                        : 'bg-[#00E599]/20 text-[#00E599] border-[#00E599]/40 hover:bg-[#00E599]/30'
                    }`}
                    title={isVoiceMuted ? 'Activar voz del entrenador' : 'Silenciar voz'}
                  >
                    {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>

            {/* Subtitles text */}
            <p className="mt-2 text-xs sm:text-sm font-semibold text-white leading-relaxed">
              {speechBubbleText}
            </p>

            {/* Live Synchronized Audio Wave Visualizer when speaking */}
            {isSpeaking && (
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#00E599] uppercase tracking-wider">
                    Audio sincronizado:
                  </span>
                  <div className="flex items-center gap-1 h-3.5">
                    <span 
                      className="w-1 bg-[#00E599] rounded-full transition-all duration-100" 
                      style={{ height: `${Math.max(4, activeViseme * 14)}px` }} 
                    />
                    <span 
                      className="w-1 bg-[#00F0FF] rounded-full transition-all duration-100" 
                      style={{ height: `${Math.max(6, activeViseme * 18)}px` }} 
                    />
                    <span 
                      className="w-1 bg-[#00E599] rounded-full transition-all duration-100" 
                      style={{ height: `${Math.max(4, activeViseme * 12)}px` }} 
                    />
                    <span 
                      className="w-1 bg-[#00F0FF] rounded-full transition-all duration-100" 
                      style={{ height: `${Math.max(8, activeViseme * 16)}px` }} 
                    />
                  </div>
                </div>

                <span className="text-[10px] text-stone-400 font-medium">
                  {Math.round(activeViseme * 100)}% fonema
                </span>
              </div>
            )}

            {/* Speech bubble arrow pointer */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#0F1713] border-r border-b border-[#00E599]/25 transform rotate-45" />
          </div>
        </div>
      )}

      {/* Main Character Viewport */}
      <div 
        className={`relative ${sizeClasses.wrapper} transition-all duration-500 ${
          interactive ? 'hover:scale-[1.02] cursor-pointer' : ''
        }`}
      >
        {/* Ambient Glow Aura with turquoise & cyan neon */}
        <div 
          className={`absolute inset-0 rounded-[36px] blur-xl -z-10 pointer-events-none transition-all duration-700 ${
            isListening 
              ? 'bg-rose-500/30 scale-110' 
              : isSpeaking 
              ? 'bg-[#00E599]/25 scale-110' 
              : isThinking 
              ? 'bg-[#00F0FF]/30 scale-105' 
              : 'bg-gradient-to-tr from-[#00E599]/20 via-[#00F0FF]/15 to-transparent scale-105'
          }`}
        />

        {/* Character Image container with sports border */}
        <div 
          className={`relative w-full h-full rounded-[32px] sm:rounded-[36px] overflow-hidden border shadow-2xl bg-[#0B110E] transition-all duration-500 ${
            isSpeaking 
              ? 'border-[#00E599] ring-2 ring-[#00E599]/40' 
              : isListening 
              ? 'border-rose-500 ring-2 ring-rose-500/40' 
              : 'border-white/15'
          }`}
        >
          {/* Natural breathing and micro-movement transform */}
          <div 
            className="w-full h-full relative overflow-hidden"
            style={{
              transform: isSpeaking 
                ? `scale(${1 + activeViseme * 0.025})` 
                : 'scale(1)',
              transition: 'transform 0.15s ease-out'
            }}
          >
            <img
              src={imageSrc}
              alt="Vitalia Coach Alex"
              referrerPolicy="no-referrer"
              className={`${sizeClasses.img} transition-all duration-700 object-cover ${
                isSpeaking ? 'brightness-105' : 'brightness-100'
              }`}
            />

            {/* Coordinated subtle speech lip/chin lighting ripple when speaking */}
            {isSpeaking && activeViseme > 0.4 && (
              <div 
                className="absolute inset-x-0 bottom-1/4 h-12 bg-gradient-to-t from-[#00E599]/10 via-[#00F0FF]/5 to-transparent pointer-events-none transition-opacity duration-100"
                style={{ opacity: activeViseme }}
              />
            )}
          </div>

          {/* Luxury studio ambient shadow gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

          {/* Top subtle identity pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-black tracking-wider border border-white/15">
            <span className="text-[#00E599]">⚡</span>
            <span>{coachBadgeTitle}</span>
          </div>

          {/* Audio toggle button if in large view */}
          {size !== 'sm' && onVoiceToggle && !showSpeechBubble && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onVoiceToggle();
              }}
              className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition cursor-pointer border ${
                isVoiceMuted
                  ? 'bg-black/60 text-stone-300 border-white/20 hover:bg-black/80'
                  : 'bg-[#00E599]/20 text-[#00E599] border-[#00E599]/50 hover:bg-[#00E599]/30'
              }`}
              title={isVoiceMuted ? 'Activar voz' : 'Silenciar'}
            >
              {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Bottom Coach Name & Title overlay */}
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
            <div>
              <h4 className="font-extrabold text-sm font-heading leading-tight drop-shadow-md text-white flex items-center gap-1.5">
                <span>{coachDisplayName}</span>
                <span className="text-[#00E599] text-xs">• Vitalia Coach</span>
              </h4>
              <p className="text-[11px] text-stone-300 drop-shadow-sm">
                {isFemale ? 'Entrenadora Personal Humana' : 'Entrenador Personal Humano'}
              </p>
            </div>

            {/* Speaking / Listening animated indicator badge */}
            {(isSpeaking || isListening) && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[10px]">
                {isListening ? (
                  <>
                    <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                    <span className="text-rose-200 font-bold">Oído</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#00E599] animate-pulse" />
                    <span className="text-[#00E599] font-bold">Voz</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Live Status Indicator Pill floating at bottom */}
        {showStatusPill && (
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0D1411]/95 backdrop-blur-md border border-[#00E599]/30 shadow-lg text-[11px] font-extrabold text-white whitespace-nowrap z-10">
            <span className={`w-2 h-2 rounded-full ${statusDotClass}`} />
            <span>{statusText}</span>
          </div>
        )}
      </div>
    </div>
  );
};
