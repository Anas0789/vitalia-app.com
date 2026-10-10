import React, { useState, useEffect } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  X, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  MessageSquare, 
  Sparkles, 
  AlertCircle,
  Camera
} from 'lucide-react';
import { 
  startListeningToUser, 
  stopListeningToUser, 
  speakCoachReply, 
  stopCoachSpeech, 
  repeatLastCoachMessage,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported
} from '../utils/coachVoice';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export const ImmersiveVoiceModal: React.FC<Props> = ({ isOpen, onClose, initialPrompt }) => {
  const { 
    userProfile, 
    userAccount, 
    consumedCalories, 
    targetCalories, 
    remainingCalories, 
    dayLog 
  } = useVitalia();

  const coachGender: 'male' | 'female' = userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male');
  const isFemaleCoach = coachGender === 'female';
  const coachDisplayName = isFemaleCoach ? 'Elena' : 'Alex';

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [visemeIntensity, setVisemeIntensity] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live subtitles
  const [currentSubtitle, setCurrentSubtitle] = useState<string>(
    `¡Hola, ${userProfile.name || 'Atleta'}! Soy ${coachDisplayName}. Te escucho perfectamente. ¿Cómo te encuentras hoy o qué quieres ajustar de tu entrenamiento?`
  );

  useEffect(() => {
    if (!isOpen) {
      stopListeningToUser();
      stopCoachSpeech();
      setIsListening(false);
      setIsSpeaking(false);
      return;
    }

    // Greet user aloud when modal opens if not muted
    if (!isMuted && isSpeechSynthesisSupported()) {
      setIsSpeaking(true);
      speakCoachReply(
        currentSubtitle,
        coachGender,
        () => setIsSpeaking(true),
        () => {
          setIsSpeaking(false);
          setVisemeIntensity(0);
        },
        (intensity: number) => setVisemeIntensity(intensity)
      );
    }

    if (initialPrompt) {
      handleProcessUserInput(initialPrompt);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Toggle listening
  const handleToggleMic = () => {
    setErrorMsg(null);

    if (isListening) {
      stopListeningToUser();
      setIsListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('El reconocimiento por voz no es compatible con este navegador.');
      return;
    }

    stopCoachSpeech();
    setIsSpeaking(false);
    setIsListening(true);

    startListeningToUser(
      (transcript, isFinal) => {
        if (isFinal && transcript.trim()) {
          setIsListening(false);
          handleProcessUserInput(transcript.trim());
        }
      },
      (err) => {
        setErrorMsg(err);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  // Send input to AI coach
  const handleProcessUserInput = async (text: string) => {
    setIsThinking(true);
    setCurrentSubtitle(`Tú: «${text}»`);

    try {
      const res = await fetch('/api/coach-trainer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: [],
          workoutContext: {
            userName: userProfile.name || 'Alex',
            todayMuscle: 'Pecho y Tríceps',
            currentExercise: 'Press de banca con mancuernas',
            durationAvailable: '45 min',
            completedWorkoutsThisWeek: '3',
            targetCalories,
            consumedCalories,
            remainingCalories,
            steps: dayLog.steps,
            streak: userAccount.streak || 1,
            level: userAccount.level || 1,
            vitaliaPoints: userAccount.vitaliaPoints || 0,
            goal: userProfile.goal,
            workoutPreference: userProfile.workoutPreference,
            isRestDay: false,
          },
        }),
      });

      const data = await res.json();
      const reply = data.reply || '¡Entendido! Vamos a ajustar tu plan para dar el máximo.';
      setCurrentSubtitle(reply);
      setIsThinking(false);

      if (!isMuted) {
        setIsSpeaking(true);
        speakCoachReply(
          reply,
          coachGender,
          () => setIsSpeaking(true),
          () => {
            setIsSpeaking(false);
            setVisemeIntensity(0);
          },
          (intensity: number) => setVisemeIntensity(intensity)
        );
      }
    } catch (e) {
      setIsThinking(false);
      const fallback = 'Te he escuchado. Ajustaremos las series y descansos según tus sensaciones de hoy.';
      setCurrentSubtitle(fallback);
      if (!isMuted) {
        speakCoachReply(fallback, coachGender, () => setIsSpeaking(true), () => setIsSpeaking(false));
      }
    }
  };

  // Replay audio
  const handleRepeat = () => {
    if (isSpeaking) {
      stopCoachSpeech();
      setIsSpeaking(false);
      setVisemeIntensity(0);
      return;
    }
    setIsSpeaking(true);
    repeatLastCoachMessage(
      coachGender,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setVisemeIntensity(0);
      },
      (intensity: number) => setVisemeIntensity(intensity)
    );
  };

  // Determine state image (Elena vs Alex, speaking vs hero)
  const coachImage = isFemaleCoach
    ? (isSpeaking ? '/src/assets/images/coach_elena_speaking_1791622077906.jpg' : '/src/assets/images/coach_elena_hero_1791622064581.jpg')
    : (isSpeaking ? '/src/assets/images/coach_alex_speaking_1791588330530.jpg' : '/src/assets/images/coach_alex_hero_1791588316905.jpg');

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0F0D] flex flex-col justify-between overflow-hidden animate-in fade-in duration-300">
      
      {/* 1. Top Bar */}
      <div className="p-4 sm:p-6 flex items-center justify-between z-20 pt-safe">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#00C48C]/20 border border-[#00C48C]/40 flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00C48C] animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white font-heading">VITALIA Coach ({coachDisplayName})</h3>
            <span className="text-[10px] text-[#00C48C] font-semibold">
              {isListening ? 'Escuchando tu voz...' : isThinking ? 'Pensando respuesta...' : isSpeaking ? 'Hablando...' : 'En línea'}
            </span>
          </div>
        </div>

        {/* Top Right: Voice Enabled Pill & Close */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              if (nextMuted) stopCoachSpeech();
            }}
            className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer ${
              isMuted 
                ? 'bg-black/60 text-stone-400 border-white/10' 
                : 'bg-[#00C48C]/15 text-[#00E599] border-[#00C48C]/40'
            }`}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isMuted ? 'Silenciado' : 'Voz activada'}</span>
          </button>

          <button
            onClick={() => {
              stopListeningToUser();
              stopCoachSpeech();
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer"
            aria-label="Cerrar modo voz"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. Immersive Character Viewport (Screen 4 Match) */}
      <div className="relative flex-1 w-full max-w-md mx-auto flex items-center justify-center px-4 overflow-hidden">
        
        {/* Glow ambient background aura */}
        <div 
          className="absolute inset-0 bg-radial from-[#00C48C]/20 via-transparent to-transparent pointer-events-none blur-3xl transform scale-125"
        />

        {/* Coach Character Photo with lip-sync / talking motion transform */}
        <div className="relative w-full aspect-3/4 max-h-[65vh] rounded-[40px] overflow-hidden border border-white/15 shadow-2xl bg-black">
          <img
            src={coachImage}
            alt="Coach Alex"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top transition-transform duration-300"
            style={{
              transform: isSpeaking 
                ? `scale(${1.0 + visemeIntensity * 0.03}) translateY(${visemeIntensity * -2}px)` 
                : 'scale(1.0)',
            }}
          />

          {/* Real-time subtle mouth viseme illumination / audio equalizer sync */}
          {isSpeaking && (
            <div className="absolute inset-x-0 bottom-16 flex items-center justify-center gap-1 pointer-events-none">
              <div 
                className="w-1.5 bg-[#00E599] rounded-full transition-all duration-100"
                style={{ height: `${8 + visemeIntensity * 16}px` }}
              />
              <div 
                className="w-1.5 bg-[#00E599] rounded-full transition-all duration-100"
                style={{ height: `${12 + visemeIntensity * 24}px` }}
              />
              <div 
                className="w-1.5 bg-[#00E599] rounded-full transition-all duration-100"
                style={{ height: `${6 + visemeIntensity * 14}px` }}
              />
            </div>
          )}

          {/* Bottom vignette gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0D] via-transparent to-transparent pointer-events-none" />
        </div>

      </div>

      {/* 3. Subtitles Card & Controls (Screen 4 Match) */}
      <div className="p-4 sm:p-6 space-y-4 max-w-md w-full mx-auto z-20 pb-safe">
        
        {/* Error notice if microphone denied */}
        {errorMsg && (
          <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-2xl text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Live Subtitle Card */}
        <div className="bg-[#151E1A]/90 backdrop-blur-xl rounded-3xl p-4.5 border border-white/10 shadow-xl space-y-2 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#00E599]">
              {isListening ? 'ESCUCHANDO...' : isThinking ? 'PROCESANDO...' : 'VITALIA COACH'}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
            {currentSubtitle}
          </p>
        </div>

        {/* Big Control Row: Camera/Chat, Big Turquoise Mic Button, Repeat */}
        <div className="flex items-center justify-center gap-6 pt-1">
          
          {/* Repeat voice button */}
          <button
            onClick={handleRepeat}
            className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition border border-white/10 cursor-pointer"
            title="Repetir último mensaje"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* GIANT TURQUOISE MIC BUTTON (Screen 4 center button) */}
          <div className="relative">
            {isListening && (
              <span className="absolute -inset-2 rounded-full bg-[#00E599]/40 animate-ping pointer-events-none" />
            )}
            <button
              onClick={handleToggleMic}
              className={`w-18 h-18 rounded-full flex items-center justify-center text-black font-black transition-all transform active:scale-95 shadow-2xl cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white ring-4 ring-rose-500/30 animate-pulse'
                  : 'bg-[#00C48C] hover:bg-[#00E599] text-[#0A0F0D] ring-4 ring-[#00C48C]/20 shadow-[#00C48C]/30'
              }`}
              title={isListening ? 'Detener y procesar voz' : 'Hablar con el entrenador'}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          {/* Close / Return to text chat */}
          <button
            onClick={() => {
              stopListeningToUser();
              stopCoachSpeech();
              onClose();
            }}
            className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition border border-white/10 cursor-pointer"
            title="Cerrar y volver al chat"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

      </div>

    </div>
  );
};
