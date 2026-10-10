import React, { useState, useEffect, useRef } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  INITIAL_TODAY_WORKOUT, 
  EXERCISE_LIBRARY,
  INITIAL_TRAINING_PROFILE,
  INITIAL_NUTRITION_PRO_PROFILE
} from '../data/exerciseLibrary';
import { WorkoutRoutine, ExerciseDefinition } from '../types';
import { WorkoutPlayerModal } from '../components/WorkoutPlayerModal';
import { ExerciseLibraryModal } from '../components/ExerciseLibraryModal';
import { ExerciseTechniqueModal } from '../components/ExerciseTechniqueModal';
import { VitaliaCoach, CoachVisualState } from '../components/VitaliaCoach';
import { 
  startListeningToUser, 
  stopListeningToUser, 
  speakCoachReply, 
  stopCoachSpeech, 
  repeatLastCoachMessage,
  isSpeechRecognitionSupported 
} from '../utils/coachVoice';
import { 
  Crown, 
  Play, 
  Sparkles, 
  Dumbbell, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  ChevronRight, 
  Clock, 
  Lock, 
  Flame, 
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Square,
  Activity,
  Heart,
  Zap,
  CheckCircle2
} from 'lucide-react';

export const ProTrainerScreen: React.FC = () => {
  const {
    isPro,
    openPaywall,
    setIsSubscriptionModalOpen,
    userAccount,
    userProfile,
    targetCalories,
    consumedCalories,
    remainingCalories,
    dayLog,
    activeScreen,
    updateProfile,
  } = useVitalia();

  const coachGender: 'male' | 'female' = userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male');
  const isFemaleCoach = coachGender === 'female';
  const coachDisplayName = isFemaleCoach ? 'Elena' : 'Alex';

  // Active workout routine
  const [currentRoutine, setCurrentRoutine] = useState<WorkoutRoutine>(INITIAL_TODAY_WORKOUT as any);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isTechniqueModalOpen, setIsTechniqueModalOpen] = useState(false);
  const [inspectingExercise, setInspectingExercise] = useState<ExerciseDefinition | null>(null);

  // Coach Character State
  const [coachState, setCoachState] = useState<CoachVisualState>('greeting');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [visemeIntensity, setVisemeIntensity] = useState<number>(0);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  // 1-on-1 Coach Chat history
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp?: string }>>([
    {
      role: 'assistant',
      text: `¡Hola ${userProfile.name || 'Atleta'}! Soy tu Vitalia Coach ${coachDisplayName} 👋 Hoy tenemos programada sesión de **${INITIAL_TODAY_WORKOUT.targetMuscle}** (${INITIAL_TODAY_WORKOUT.estimatedMinutes} min). Puedes pulsar el micrófono para hablarme directamente o preguntarme cualquier duda sobre tus comidas o ejercicios. ¿Listo para entrenar?`,
      timestamp: 'Ahora',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isCoachThinking, setIsCoachThinking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Quick Action Prompts requested by user
  const quickActions = [
    { label: '¿Qué entreno hoy?', prompt: '¿Qué entreno hoy y cuál es el enfoque principal?' },
    { label: '¿Qué como hoy?', prompt: '¿Qué como hoy para cumplir mis calorías y macros?' },
    { label: 'Adapta mi entrenamiento', prompt: 'Adapta mi entrenamiento: solo tengo 25 minutos y quiero máxima eficiencia.' },
    { label: 'Analiza mi progreso', prompt: 'Analiza mi progreso, mi racha actual y mis puntos.' },
    { label: '¿Qué me toca mañana?', prompt: '¿Qué entrenamiento o descanso me toca mañana?' },
    { label: 'Motívame', prompt: 'Motívame para darlo todo en el entrenamiento de hoy.' },
    { label: 'Explícame este ejercicio', prompt: `Explícame la técnica correcta de ${currentRoutine.exercises[0]?.exercise.name || 'Sentadilla'}.` },
    { label: 'Me duele el hombro', prompt: 'Me duele el hombro, quiero parar este ejercicio o sustituirlo.' },
  ];

  // Auto-scroll chat on message addition
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isCoachThinking]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopListeningToUser();
      stopCoachSpeech();
    };
  }, []);

  // Voice recognition toggle
  const handleToggleListening = () => {
    setVoiceError(null);

    if (isListening) {
      stopListeningToUser();
      setIsListening(false);
      setCoachState('greeting');
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setVoiceError('El reconocimiento de voz no es compatible con este navegador. Puedes escribir directamente.');
      return;
    }

    stopCoachSpeech();
    setIsSpeaking(false);
    setIsListening(true);
    setCoachState('listening');

    startListeningToUser(
      (transcript, isFinal) => {
        setChatInput(transcript);
        if (isFinal) {
          setIsListening(false);
          setCoachState('greeting');
          handleSendMessage(transcript);
        }
      },
      (err) => {
        setVoiceError(err);
        setIsListening(false);
        setCoachState('greeting');
      },
      () => {
        setIsListening(false);
        setCoachState('greeting');
      }
    );
  };

  // Stop coach speaking immediately
  const handleStopSpeech = () => {
    stopCoachSpeech();
    setIsSpeaking(false);
    setVisemeIntensity(0);
    setCoachState('greeting');
  };

  // Repeat last coach speech
  const handleRepeatSpeech = () => {
    if (!lastSpokenText) return;
    setIsSpeaking(true);
    setCoachState('speaking');
    repeatLastCoachMessage(
      coachGender,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setVisemeIntensity(0);
        setCoachState('greeting');
      },
      (intensity) => setVisemeIntensity(intensity)
    );
  };

  // Chat submit
  const handleSendMessage = async (customPrompt?: string) => {
    const text = (customPrompt || chatInput).trim();
    if (!text || isCoachThinking) return;

    // Check PRO feature
    if (!isPro) {
      openPaywall('ai_coach');
      return;
    }

    // Stop ongoing speech
    stopCoachSpeech();
    setIsSpeaking(false);
    setVisemeIntensity(0);

    const now = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const newMsgs = [...chatMessages, { role: 'user' as const, text, timestamp: now }];
    setChatMessages(newMsgs);
    setChatInput('');
    setIsCoachThinking(true);
    setCoachState('speaking');

    try {
      const res = await fetch('/api/coach-trainer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: newMsgs.map((m) => ({ role: m.role, content: m.text })),
          workoutContext: {
            userName: userProfile.name,
            todayMuscle: currentRoutine.targetMuscle,
            currentExercise: currentRoutine.exercises[0]?.exercise.name,
            durationAvailable: `${currentRoutine.estimatedMinutes} min`,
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
            coachGender,
            coachName: coachDisplayName,
          },
        }),
      });

      const data = await res.json();
      const reply = data.reply || 'Entendido. Adaptamos tu plan para conseguir tu máximo rendimiento.';
      setLastSpokenText(reply);

      // Determine visual expression based on content
      const lower = reply.toLowerCase();
      if (lower.includes('enhorabuena') || lower.includes('excelente') || lower.includes('racha') || lower.includes('gran trabajo') || lower.includes('récord')) {
        setCoachState('celebrating');
      } else if (lower.includes('disciplina') || lower.includes('vamos') || lower.includes('imparable') || lower.includes('fuerza')) {
        setCoachState('motivating');
      } else if (lower.includes('técnica') || lower.includes('ejercicio') || lower.includes('fase') || lower.includes('cadencia')) {
        setCoachState('explaining');
      } else if (lower.includes('descanso') || lower.includes('recuperación')) {
        setCoachState('resting');
      } else {
        setCoachState('speaking');
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Speak reply out loud if not muted
      if (!isVoiceMuted) {
        setIsSpeaking(true);
        speakCoachReply(
          reply,
          coachGender,
          () => setIsSpeaking(true),
          () => {
            setIsSpeaking(false);
            setVisemeIntensity(0);
            setCoachState('greeting');
          },
          (intensity) => setVisemeIntensity(intensity)
        );
      } else {
        setTimeout(() => setCoachState('greeting'), 3500);
      }
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'No he podido conectar temporalmente con el servidor. Pero recuerda que puedes ajustar cualquier ejercicio directamente desde la lista.',
          timestamp: now,
        },
      ]);
      setCoachState('greeting');
    } finally {
      setIsCoachThinking(false);
    }
  };

  const handleStartWorkout = () => {
    if (!isPro) {
      openPaywall('ai_coach');
      return;
    }
    stopCoachSpeech();
    setIsPlayerOpen(true);
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in text-white">
      
      {/* 1. Header with VITALIA COACH Identity */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black font-heading tracking-tight text-white">
              TU ENTRENADOR
            </h1>
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#00E599]/15 text-[#00E599] px-2.5 py-0.5 rounded-full border border-[#00E599]/30">
              VITALIA COACH
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
            Entrenador personal inteligente, voz interactiva y demostraciones técnicas
          </p>
        </div>

        {/* Coach quick switcher and Library button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              stopCoachSpeech();
              updateProfile({ preferredCoach: isFemaleCoach ? 'male' : 'female' });
            }}
            className="p-2 sm:px-3 sm:py-2 bg-[#121915] border border-[#00E599]/30 hover:border-[#00E599] rounded-2xl text-stone-200 hover:text-white transition shadow-sm flex items-center gap-2 text-xs font-bold cursor-pointer"
            title={`Cambiar a Coach ${isFemaleCoach ? 'Alex (Hombre)' : 'Elena (Mujer)'}`}
          >
            <img 
              src={isFemaleCoach ? '/src/assets/images/coach_elena_hero_1791622064581.jpg' : '/src/assets/images/coach_alex_hero_1791588316905.jpg'} 
              alt={coachDisplayName}
              className="w-5 h-5 rounded-full object-cover border border-[#00E599]/60"
            />
            <span className="hidden sm:inline">Coach {coachDisplayName}</span>
            <RotateCcw className="w-3.5 h-3.5 text-[#00E599]" />
          </button>

          <button
            onClick={() => setIsLibraryOpen(true)}
            className="p-2.5 sm:px-3.5 sm:py-2 bg-[#121915] border border-white/10 hover:border-[#00E599]/40 rounded-2xl text-stone-300 hover:text-white transition shadow-sm flex items-center gap-2 text-xs font-bold cursor-pointer"
            title="Biblioteca de ejercicios guiados"
          >
            <BookOpen className="w-4 h-4 text-[#00E599]" />
            <span className="hidden sm:inline">Biblioteca</span>
          </button>
        </div>
      </div>

      {/* FREE PAYWALL BANNER IF NOT PRO */}
      {!isPro && (
        <div className="bg-gradient-to-br from-[#121915] to-[#1A251F] rounded-3xl p-6 text-white space-y-4 shadow-xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#00E599]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-2 text-[#00E599] text-xs font-bold uppercase tracking-wider">
            <Lock className="w-4 h-4" />
            <span>VITALIA PRO — ENTRENADOR PERSONAL HUMANO 1 A 1</span>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-black font-heading text-white">
              Habla por voz directamente con tu Vitalia Coach
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Desbloquea conversación por voz manos libres, adaptación inmediata según tu fatiga o dolor, y entrenamientos guiados con demostraciones en movimiento.
            </p>
          </div>

          <button
            onClick={() => setIsSubscriptionModalOpen(true)}
            className="w-full py-3.5 bg-[#00E599] hover:bg-[#00c985] text-black rounded-2xl text-xs sm:text-sm font-black transition shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Crown className="w-4 h-4 fill-black" />
            <span>DESBLOQUEAR PRO (7 DÍAS GRATIS)</span>
          </button>
        </div>
      )}

      {/* 2. PROTAGONISTA: VITALIA COACH (HERO VIEWPORT CON PERSONAJE HUMANO ATLETA) */}
      <div className="bg-gradient-to-b from-[#121915] via-[#0E1511] to-[#0A0F0D] rounded-3xl p-5 sm:p-6 border border-white/10 shadow-2xl flex flex-col items-center text-center space-y-4 relative overflow-hidden">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#00E599]/10 to-transparent pointer-events-none" />

        {/* Character Card Viewport with Lip-Sync & Voice coordination */}
        <VitaliaCoach
          state={coachState}
          size="hero"
          coachGender={coachGender}
          isSpeaking={isSpeaking}
          isListening={isListening}
          isThinking={isCoachThinking}
          showStatusPill={true}
          isVoiceMuted={isVoiceMuted}
          visemeIntensity={visemeIntensity}
          showSpeechBubble={isSpeaking || lastSpokenText.length > 0}
          speechBubbleText={isSpeaking ? (lastSpokenText || 'Hablando contigo...') : (lastSpokenText || undefined)}
          onRepeatVoice={handleRepeatSpeech}
          onStopVoice={handleStopSpeech}
          onVoiceToggle={() => {
            const nextMuted = !isVoiceMuted;
            setIsVoiceMuted(nextMuted);
            if (nextMuted) handleStopSpeech();
          }}
        />

        {/* Dynamic Coach Headline & Status */}
        <div className="max-w-md space-y-1 z-10">
          <h2 className="text-lg sm:text-xl font-black font-heading text-white">
            {isListening
              ? 'Te estoy escuchando... Di lo que necesitas'
              : isCoachThinking
              ? 'Analizando tu plan, fatiga y calorías...'
              : isSpeaking
              ? 'Explicándote tu plan en tiempo real'
              : `«Hola ${userProfile.name || 'Atleta'}, estoy listo para guiar tu entrenamiento.»`}
          </h2>
          <p className="text-xs text-stone-400">
            Pulsa el micrófono para hablarme libremente o escribe tu consulta abajo.
          </p>
        </div>

        {/* Voice Error notice if microphone denied */}
        {voiceError && (
          <div className="w-full max-w-md p-3 bg-rose-950/60 rounded-2xl border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{voiceError}</span>
          </div>
        )}
      </div>

      {/* 3. CONVERSACIÓN REAL CON EL ENTRENADOR (STREAM + BOTONES GRANDES PARA GYM) */}
      <div className="bg-[#121915] rounded-3xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00E599]" />
            <h3 className="text-sm font-bold font-heading text-white">
              Conversación con Vitalia Coach
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {isSpeaking && (
              <button
                onClick={handleStopSpeech}
                className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                title="Detener voz actual"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Detener voz</span>
              </button>
            )}

            <button
              onClick={() => {
                const nextMuted = !isVoiceMuted;
                setIsVoiceMuted(nextMuted);
                if (nextMuted) handleStopSpeech();
              }}
              className={`p-2 rounded-full border text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                isVoiceMuted
                  ? 'bg-black/40 text-stone-400 border-white/10 hover:text-white'
                  : 'bg-[#00E599]/20 text-[#00E599] border-[#00E599]/40 hover:bg-[#00E599]/30'
              }`}
              title={isVoiceMuted ? 'Activar voz del entrenador' : 'Silenciar voz'}
            >
              {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="text-[10px] hidden sm:inline">{isVoiceMuted ? 'Silenciado' : 'Voz activa'}</span>
            </button>
          </div>
        </div>

        {/* Chat message stream */}
        <div className="space-y-3.5 max-h-80 overflow-y-auto p-1 pr-2 no-scrollbar">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-[#00E599] text-black flex items-center justify-center text-xs shrink-0 font-black shadow-md">
                  VC
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#00E599] text-black rounded-br-none shadow-md font-medium'
                    : 'bg-[#18221D] text-white border border-white/10 rounded-bl-none shadow-sm'
                }`}
              >
                <div className="font-medium whitespace-pre-line">
                  {msg.text}
                </div>
                {msg.timestamp && (
                  <span className={`text-[10px] block text-right mt-1.5 ${msg.role === 'user' ? 'text-black/60' : 'text-stone-400'}`}>
                    {msg.timestamp}
                  </span>
                )}
              </div>
            </div>
          ))}

          {isCoachThinking && (
            <div className="flex gap-2.5 justify-start">
              <div className="w-8 h-8 rounded-full bg-[#00E599] text-black flex items-center justify-center text-xs shrink-0 font-black">
                VC
              </div>
              <div className="bg-[#18221D] border border-white/10 rounded-2xl p-3 text-xs text-stone-300 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00E599]" />
                <span>Vitalia Coach está escribiendo tu recomendación personalizada...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Chips requested in prompt */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
            Acciones rápidas para hoy:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {quickActions.map((act, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(act.prompt)}
                className="px-3.5 py-2 rounded-full bg-white/5 hover:bg-[#00E599]/20 hover:text-[#00E599] text-stone-300 text-xs font-bold whitespace-nowrap border border-white/10 transition cursor-pointer active:scale-95"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar with Large Mic Button for Gym Use */}
        <div className="flex items-center gap-2 pt-2">
          {/* Real Web Speech Voice Button */}
          <button
            type="button"
            onClick={handleToggleListening}
            className={`p-3.5 rounded-2xl border transition flex items-center justify-center cursor-pointer shadow-lg active:scale-95 ${
              isListening
                ? 'bg-rose-500 text-white border-rose-400 animate-pulse ring-4 ring-rose-500/30'
                : 'bg-white/10 text-white border-white/15 hover:bg-[#00E599] hover:text-black hover:border-[#00E599]'
            }`}
            title={isListening ? 'Detener escucha' : 'Hablar por micrófono con el entrenador'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={isListening ? 'Escuchando tu voz...' : 'Escribe o pregunta algo a Alex...'}
            disabled={isCoachThinking}
            className="flex-1 bg-black/40 border border-white/15 rounded-2xl px-4 py-3.5 text-xs sm:text-sm text-white placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-[#00E599] focus:border-[#00E599] transition"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!chatInput.trim() || isCoachThinking}
            className="p-3.5 bg-[#00E599] hover:bg-[#00c985] disabled:opacity-40 text-black font-black rounded-2xl transition shadow-lg flex items-center justify-center cursor-pointer active:scale-95"
            title="Enviar mensaje"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* 4. ENTRENAMIENTO DE HOY (PRESENTADO Y GUIADO POR COACH ALEX) */}
      <div className="bg-[#121915] rounded-3xl p-5 sm:p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#00E599] bg-[#00E599]/10 px-2.5 py-0.5 rounded-full border border-[#00E599]/30">
              SESIÓN PROGRAMADA
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-heading text-white mt-1">
              {currentRoutine.targetMuscle.toUpperCase()} GUIADO
            </h2>
          </div>
          <span className="text-xs font-black text-amber-400 bg-amber-950/50 px-3 py-1 rounded-xl border border-amber-500/30">
            +{currentRoutine.xpReward} XP
          </span>
        </div>

        {/* Workout highlights card */}
        <div className="p-4 bg-black/40 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Enfoque principal:
            </span>
            <span className="text-lg font-black font-heading text-white">
              {currentRoutine.targetMuscle.toUpperCase()}
            </span>
            <div className="flex items-center gap-3 text-xs text-stone-400 pt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#00E599]" />
                {currentRoutine.estimatedMinutes} min
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Dumbbell className="w-3.5 h-3.5 text-[#00E599]" />
                {currentRoutine.exercises.length} ejercicios
              </span>
            </div>
          </div>

          {/* Primary Action Button to Start Guided Session */}
          <button
            onClick={handleStartWorkout}
            className="w-full sm:w-auto px-6 py-4 bg-[#00E599] hover:bg-[#00c985] text-black font-black rounded-2xl text-xs sm:text-sm transition shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>EMPEZAR ENTRENAMIENTO GUIADO</span>
          </button>
        </div>

        {/* Exercises list with on-demand Coach Alex Demonstration */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Ejercicios de la rutina:
            </span>
            <span className="text-[11px] text-stone-500">
              Pulsa en cualquier ejercicio para ver la técnica con Coach Alex
            </span>
          </div>

          <div className="space-y-2">
            {currentRoutine.exercises.map((item, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setInspectingExercise(item.exercise);
                  setIsTechniqueModalOpen(true);
                }}
                className="p-3.5 bg-black/30 hover:bg-black/50 rounded-2xl border border-white/5 hover:border-[#00E599]/30 flex items-center justify-between text-xs transition cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-white/10 text-[#00E599] font-bold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-extrabold text-white text-sm group-hover:text-[#00E599] transition">
                      {item.exercise.name}
                    </h4>
                    <span className="text-[11px] text-stone-400">
                      {item.targetSets} series × {item.targetReps} reps • Descanso {item.restSeconds}s
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#00E599] bg-[#00E599]/10 px-2.5 py-1 rounded-lg border border-[#00E599]/20 group-hover:bg-[#00E599] group-hover:text-black transition">
                    Ver técnica
                  </span>
                  <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-white" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Guided Workout Player Modal with VITALIA COACH as guide */}
      <WorkoutPlayerModal
        routine={currentRoutine}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
      />

      {/* Exercise Library Modal */}
      <ExerciseLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onSelectExercise={(ex) => {
          setInspectingExercise(ex);
          setIsTechniqueModalOpen(true);
        }}
      />

      {/* Technical Demonstration Modal with Coach Alex */}
      <ExerciseTechniqueModal
        exercise={inspectingExercise}
        isOpen={isTechniqueModalOpen}
        onClose={() => setIsTechniqueModalOpen(false)}
      />

    </div>
  );
};
