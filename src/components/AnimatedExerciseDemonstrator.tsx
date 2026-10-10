import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp,
  Activity,
  Zap,
  Info
} from 'lucide-react';
import { ExerciseDefinition } from '../types';

interface Props {
  exercise: ExerciseDefinition;
  onNext?: () => void;
  nextExerciseName?: string;
  className?: string;
}

export const AnimatedExerciseDemonstrator: React.FC<Props> = ({
  exercise,
  onNext,
  nextExerciseName,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTimeSec, setCurrentTimeSec] = useState(24);
  const totalDurationSec = 45;
  const [speed, setSpeed] = useState<1 | 0.75>(1);
  const [activePhase, setActivePhase] = useState<'excentrico' | 'inflexion' | 'concentrico' | 'bloqueo'>('excentrico');
  const [repCount, setRepCount] = useState(4);
  const [isTipsExpanded, setIsTipsExpanded] = useState(true);
  const [isMistakesExpanded, setIsMistakesExpanded] = useState(false);

  // Determine correct real photorealistic human trainer asset based on exercise
  const getDemonstrationImage = () => {
    const id = exercise.id.toLowerCase();
    const name = exercise.name.toLowerCase();

    if (id.includes('muerto') || name.includes('muerto') || id.includes('deadlift')) {
      return { src: '/src/assets/images/coach_alex_deadlift_1791588934058.jpg', isCustom: true };
    }
    if (id.includes('curl') || name.includes('curl') || id.includes('biceps') || name.includes('bíceps')) {
      return { src: '/src/assets/images/coach_alex_curl_1791588947489.jpg', isCustom: true };
    }
    if (id.includes('banca') || name.includes('banca') || id.includes('press_mancuerna') || name.includes('mancuerna')) {
      return { src: '/src/assets/images/coach_alex_benchpress_1791588339839.jpg', isCustom: true };
    }
    if (id.includes('sentadilla') || name.includes('sentadilla') || id.includes('pierna') || id.includes('squat')) {
      return { src: '/src/assets/images/coach_alex_squat_1791588350175.jpg', isCustom: true };
    }
    if (id.includes('pushdown') || name.includes('polea') || id.includes('triceps') || name.includes('tríceps')) {
      return { src: '/src/assets/images/coach_alex_pushdown_1791588360033.jpg', isCustom: true };
    }
    // Category fallbacks
    if (exercise.category === 'pecho' || exercise.category === 'hombros') {
      return { src: '/src/assets/images/coach_alex_benchpress_1791588339839.jpg', isCustom: false };
    }
    if (exercise.category === 'espalda') {
      return { src: '/src/assets/images/coach_alex_deadlift_1791588934058.jpg', isCustom: false };
    }
    if (exercise.category === 'cuadriceps' || exercise.category === 'femorales' || exercise.category === 'gluteos' || exercise.category === 'gemelos') {
      return { src: '/src/assets/images/coach_alex_squat_1791588350175.jpg', isCustom: false };
    }
    if (exercise.category === 'biceps') {
      return { src: '/src/assets/images/coach_alex_curl_1791588947489.jpg', isCustom: false };
    }
    return { src: '/src/assets/images/coach_alex_pushdown_1791588360033.jpg', isCustom: false };
  };

  const demoAsset = getDemonstrationImage();
  const imageSrc = demoAsset.src;

  // Animation cycle loop (3.5 seconds per rep: 2s eccentric, 0.5s inflection, 1s concentric)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTimeSec((prev) => {
          const next = prev + 0.1 * speed;
          if (next >= totalDurationSec) return 0;
          return parseFloat(next.toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  // Phase calculation based on rep cycle (3.5s cycle)
  useEffect(() => {
    const cyclePos = (currentTimeSec % 3.5);
    if (cyclePos < 1.8) {
      setActivePhase('excentrico');
    } else if (cyclePos < 2.3) {
      setActivePhase('inflexion');
    } else if (cyclePos < 3.2) {
      setActivePhase('concentrico');
    } else {
      setActivePhase('bloqueo');
    }
    setRepCount(Math.floor(currentTimeSec / 3.5) + 1);
  }, [currentTimeSec]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, (currentTimeSec / totalDurationSec) * 100);

  const phaseLabels = {
    excentrico: { label: 'Descenso controlado (2s)', color: 'text-amber-400 bg-amber-950/40 border-amber-500/30' },
    inflexion: { label: 'Punto de máxima tensión', color: 'text-rose-400 bg-rose-950/40 border-rose-500/30' },
    concentrico: { label: 'Empuje con potencia (1s)', color: 'text-[#00E599] bg-emerald-950/40 border-[#00E599]/30' },
    bloqueo: { label: 'Bloqueo seguro y control', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30' },
  };

  return (
    <div className={`space-y-4 ${className}`}>
      
      {/* 1. Main Human Trainer Video / Animated Player Card */}
      <div className="relative rounded-3xl overflow-hidden bg-[#121815] border border-white/10 shadow-2xl group">
        
        {/* Aspect Ratio Video Box */}
        <div className="relative aspect-4/3 sm:aspect-16/10 w-full overflow-hidden bg-black">
          <img
            src={imageSrc}
            alt={exercise.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform duration-700 ${
              isPlaying ? (activePhase === 'excentrico' ? 'scale-103' : 'scale-100') : 'scale-100'
            }`}
          />

          {/* Luxury ambient gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0D] via-black/20 to-black/30 pointer-events-none" />

          {/* Top Live Badges */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-black text-white">
              <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse" />
              <span>COACH ALEX DEMO</span>
            </div>

            <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md ${phaseLabels[activePhase].color}`}>
              {phaseLabels[activePhase].label}
            </div>
          </div>

          {/* Center Play/Pause button on hover / pause */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-14 h-14 rounded-full bg-black/60 hover:bg-[#00E599] text-white hover:text-black border border-white/20 backdrop-blur-md flex items-center justify-center transition-all transform hover:scale-110 shadow-2xl cursor-pointer"
              title={isPlaying ? 'Pausar demostración' : 'Reproducir'}
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
            </button>
          </div>

          {/* Bottom Video Controls & Scrubber */}
          <div className="absolute bottom-3 left-3 right-3 space-y-2 pointer-events-auto">
            
            {/* Scrubber slider bar */}
            <div className="relative w-full h-1.5 bg-white/20 hover:h-2 rounded-full overflow-hidden transition-all cursor-pointer">
              <div 
                className="h-full bg-[#00E599] rounded-full transition-all duration-100"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Time & Speed Controls */}
            <div className="flex items-center justify-between text-xs text-white/90">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white text-xs">
                  {formatTime(currentTimeSec)} <span className="text-white/40">/ {formatTime(totalDurationSec)}</span>
                </span>
                <span className="text-[11px] font-semibold text-[#00E599] bg-[#00E599]/10 px-2 py-0.5 rounded-full border border-[#00E599]/20">
                  Rep #{repCount}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSpeed(speed === 1 ? 0.75 : 1)}
                  className="px-2 py-0.5 rounded-md bg-white/15 hover:bg-white/25 text-[10px] font-bold text-white border border-white/10 transition"
                  title="Ajustar velocidad de reproducción"
                >
                  {speed === 1 ? '1.0x' : '0.75x Lenta'}
                </button>
                <button
                  onClick={() => setCurrentTimeSec(0)}
                  className="p-1 rounded-md bg-white/15 hover:bg-white/25 text-white transition"
                  title="Reiniciar repetición"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Video Technical Footer Banner */}
        <div className="p-3 bg-[#151E1A] border-t border-white/5 flex items-center justify-between text-[11px] text-stone-300">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-[#00E599]" />
            <span className="font-semibold">Demostración técnica en movimiento continuo con cadencia real</span>
          </div>
          <span className="text-[10px] text-stone-400">Postura aprobada</span>
        </div>

      </div>

      {/* 2. Exercise Title & Muscles */}
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
          {exercise.name}
        </h2>
        <p className="text-xs sm:text-sm text-[#00E599] font-semibold">
          {exercise.primaryMuscles.join(' • ')} {exercise.secondaryMuscles?.length ? `• ${exercise.secondaryMuscles.join(' • ')}` : ''}
        </p>
      </div>

      {/* 3. Metrics Cards (Series x Reps, Descanso) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#151E1A] p-4 rounded-2xl border border-white/5 text-center shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
            Series × Reps
          </span>
          <div className="text-lg sm:text-xl font-black font-heading text-white mt-0.5">
            {exercise.recommendedSets || 4} × {exercise.recommendedReps || '10–12'}
          </div>
        </div>

        <div className="bg-[#151E1A] p-4 rounded-2xl border border-white/5 text-center shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
            Descanso
          </span>
          <div className="text-lg sm:text-xl font-black font-heading text-[#00E599] mt-0.5">
            {exercise.recommendedRestSec || 60}–90 seg
          </div>
        </div>
      </div>

      {/* 4. Técnica Clave (Checklist as seen in Screen 3) */}
      <div className="bg-[#151E1A] rounded-2xl p-4.5 border border-white/5 space-y-3 shadow-xs">
        <button
          onClick={() => setIsTipsExpanded(!isTipsExpanded)}
          className="w-full flex items-center justify-between text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00E599]" />
            <h4 className="text-xs sm:text-sm font-bold font-heading text-white uppercase tracking-wider">
              Técnica Clave
            </h4>
          </div>
          {isTipsExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
        </button>

        {isTipsExpanded && (
          <div className="space-y-2 pt-1 border-t border-white/5 animate-in fade-in">
            {exercise.techniqueTips.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-stone-200">
                <span className="text-[#00E599] font-black shrink-0">✓</span>
                <span className="leading-relaxed">{tip}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Errores Comunes (Desplegable limpio as requested) */}
      {exercise.commonMistakes?.length > 0 && (
        <div className="bg-[#151E1A] rounded-2xl p-4.5 border border-white/5 space-y-3 shadow-xs">
          <button
            onClick={() => setIsMistakesExpanded(!isMistakesExpanded)}
            className="w-full flex items-center justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <h4 className="text-xs sm:text-sm font-bold font-heading text-stone-300 uppercase tracking-wider">
                Errores comunes a evitar
              </h4>
            </div>
            {isMistakesExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isMistakesExpanded && (
            <div className="space-y-2 pt-1 border-t border-white/5 animate-in fade-in">
              {exercise.commonMistakes.map((mistake, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-rose-300/90">
                  <span className="text-rose-400 font-bold shrink-0">✕</span>
                  <span className="leading-relaxed">{mistake}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. Primary Action: Siguiente Button (Screen 3) */}
      {onNext && (
        <button
          onClick={onNext}
          className="w-full py-4 bg-[#00C48C] hover:bg-[#00E599] text-[#0A0F0D] rounded-2xl text-sm font-black transition-all transform active:scale-98 shadow-lg shadow-[#00C48C]/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Siguiente</span>
        </button>
      )}

    </div>
  );
};
