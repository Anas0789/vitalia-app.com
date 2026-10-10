/**
 * VITALIA COACH - Speech & Voice Integration (Web Speech API)
 * Provides real speech-to-text recognition, text-to-speech synthesis in Spanish,
 * gender-matched natural voices (male for Alex, female for Elena),
 * and audio boundary / viseme events for coordinated mouth and expression movement.
 */

export interface SpeechRecognitionResultState {
  isListening: boolean;
  transcript: string;
  error: string | null;
  isSupported: boolean;
}

// Check speech recognition support
export const isSpeechRecognitionSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
};

// Check speech synthesis support
export const isSpeechSynthesisSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
};

let activeRecognition: any = null;
let lastSpokenText: string = '';
let lastSpokenCoachGender: 'male' | 'female' = 'male';

export const getLastSpokenCoachMessage = (): string => {
  return lastSpokenText;
};

/**
 * Return actual Spanish voices registered in the current user browser.
 */
export const getAvailableSpanishVoices = (): SpeechSynthesisVoice[] => {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.filter(v => v.lang.toLowerCase().startsWith('es'));
};

/**
 * Select the most natural voice available matching the requested coach gender.
 */
export const pickBestVoiceForCoach = (gender: 'male' | 'female' = 'male'): SpeechSynthesisVoice | null => {
  if (!isSpeechSynthesisSupported()) return null;
  const spanishVoices = getAvailableSpanishVoices();
  if (spanishVoices.length === 0) return null;

  const maleKeywords = ['jorge', 'alvaro', 'pablo', 'manuel', 'diego', 'mateo', 'carlos', 'enrique', 'david', 'male', 'hombre'];
  const femaleKeywords = ['monica', 'elvira', 'helena', 'lucia', 'laura', 'paloma', 'sofia', 'victoria', 'carmen', 'female', 'mujer', 'paulina', 'rosa'];

  if (gender === 'female') {
    // 1. Try neural/natural female Spanish voices
    const namedFemale = spanishVoices.find(v => {
      const name = v.name.toLowerCase();
      return femaleKeywords.some(kw => name.includes(kw));
    });
    if (namedFemale) return namedFemale;

    // 2. Try any Spanish voice not explicitly male
    const notExplicitlyMale = spanishVoices.find(v => {
      const name = v.name.toLowerCase();
      return !maleKeywords.some(kw => name.includes(kw));
    });
    if (notExplicitlyMale) return notExplicitlyMale;

    return spanishVoices[0];
  } else {
    // 1. Try neural/natural male Spanish voices
    const namedMale = spanishVoices.find(v => {
      const name = v.name.toLowerCase();
      return maleKeywords.some(kw => name.includes(kw));
    });
    if (namedMale) return namedMale;

    // 2. Try any Spanish voice not explicitly female
    const notExplicitlyFemale = spanishVoices.find(v => {
      const name = v.name.toLowerCase();
      return !femaleKeywords.some(kw => name.includes(kw));
    });
    if (notExplicitlyFemale) return notExplicitlyFemale;

    return spanishVoices[0];
  }
};

/**
 * Pre-process text for natural conversational speech in Spanish:
 * Formats weights, reps, sets, and pauses so the voice sounds human and fluid,
 * not robotic or GPS-like.
 */
export const sanitizeTextForSpeech = (rawText: string): string => {
  return rawText
    // Remove markdown symbols
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/#/g, '')
    .replace(/•/g, ', ')
    .replace(/`/g, '')
    .replace(/\[.*?\]\(.*?\)/g, '')
    // Expand fitness shorthand naturally in Spanish
    .replace(/(\d+)\s*x\s*(\d+)/gi, '$1 series de $2 repeticiones')
    .replace(/(\d+)\s*kg/gi, '$1 kilos')
    .replace(/(\d+)\s*min/gi, '$1 minutos')
    .replace(/(\d+)\s*seg/gi, '$1 segundos')
    .replace(/1RM/gi, 'tu repetición máxima')
    .replace(/PR/gi, 'récord personal')
    .replace(/kcal/gi, 'kilocalorías')
    // Conversational pauses
    .replace(/:\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const startListeningToUser = (
  onTranscript: (text: string, isFinal: boolean) => void,
  onError: (err: string) => void,
  onEnd: () => void
): (() => void) => {
  // If coach was speaking when user activates mic, stop speech immediately
  stopCoachSpeech();

  if (!isSpeechRecognitionSupported()) {
    onError('El reconocimiento por voz no es compatible con este navegador. Puedes escribir mediante el chat.');
    return () => {};
  }

  try {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    activeRecognition = recognition;

    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          final += item[0].transcript;
        } else {
          interim += item[0].transcript;
        }
      }

      const text = final || interim;
      if (text) {
        onTranscript(text, !!final);
      }
    };

    recognition.onerror = (event: any) => {
      let message = 'Error al capturar audio del micrófono.';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        message = 'Permiso de micrófono no concedido. Por favor, habilita el micrófono en tu navegador.';
      } else if (event.error === 'no-speech') {
        message = 'No se ha detectado voz. Prueba a pulsar de nuevo y hablar claro.';
      } else if (event.error === 'network') {
        message = 'Error de red en el reconocimiento de voz. Verifica tu conexión.';
      }
      onError(message);
    };

    recognition.onend = () => {
      activeRecognition = null;
      onEnd();
    };

    recognition.start();

    return () => {
      try {
        recognition.stop();
      } catch (e) {
        // ignore
      }
      activeRecognition = null;
    };
  } catch (err: any) {
    onError('No se pudo inicializar el micrófono: ' + (err.message || 'error desconocido'));
    return () => {};
  }
};

export const stopListeningToUser = () => {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch (e) {
      // ignore
    }
    activeRecognition = null;
  }
};

/**
 * Text-to-speech for VITALIA Coach with word-boundary event listeners
 * for synchronized mouth/gesture animations and gender-matched acoustic profile.
 * Supports both:
 * speakCoachReply(text, gender, onStart, onEnd, onVisemePulse)
 * and legacy:
 * speakCoachReply(text, onStart, onEnd, onVisemePulse)
 */
export function speakCoachReply(
  text: string,
  genderOrOnStart?: 'male' | 'female' | (() => void),
  onStartOrOnEnd?: (() => void),
  onEndOrOnViseme?: (() => void) | ((intensity: number) => void),
  maybeViseme?: (intensity: number) => void
): void {
  let gender: 'male' | 'female' = 'male';
  let onStart: (() => void) | undefined;
  let onEnd: (() => void) | undefined;
  let onVisemePulse: ((intensity: number) => void) | undefined;

  if (typeof genderOrOnStart === 'function') {
    onStart = genderOrOnStart;
    onEnd = onStartOrOnEnd;
    onVisemePulse = onEndOrOnViseme as ((intensity: number) => void) | undefined;
    gender = lastSpokenCoachGender || 'male';
  } else {
    gender = genderOrOnStart || lastSpokenCoachGender || 'male';
    onStart = onStartOrOnEnd;
    onEnd = onEndOrOnViseme as (() => void) | undefined;
    onVisemePulse = maybeViseme;
  }

  if (!isSpeechSynthesisSupported()) {
    if (onStart) onStart();
    setTimeout(() => {
      if (onEnd) onEnd();
    }, 1500);
    return;
  }

  try {
    window.speechSynthesis.cancel(); // Cancel any ongoing speech

    const cleanText = sanitizeTextForSpeech(text);
    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    lastSpokenText = cleanText;
    lastSpokenCoachGender = gender;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-ES';

    // Tone modulation: adjust tempo and pitch for natural human feel
    const isPainOrCaution = /dolor|molestia|para|cuidado|lesi|detente/i.test(cleanText);
    const isEnthusiastic = /vamos|excelente|gran trabajo|enhorabuena|crack|racha|brutal/i.test(cleanText);

    if (gender === 'female') {
      utterance.pitch = isPainOrCaution ? 1.0 : isEnthusiastic ? 1.12 : 1.06;
      utterance.rate = isPainOrCaution ? 0.95 : isEnthusiastic ? 1.05 : 1.0;
    } else {
      utterance.pitch = isPainOrCaution ? 0.88 : isEnthusiastic ? 0.98 : 0.94;
      utterance.rate = isPainOrCaution ? 0.95 : isEnthusiastic ? 1.04 : 1.0;
    }

    // Select gender-matched natural Spanish voice
    const matchedVoice = pickBestVoiceForCoach(gender);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    let pulseInterval: any = null;

    if (onStart) {
      utterance.onstart = () => {
        onStart();
        // Fallback rhythmic lip-sync pulse in case browser doesn't fire onboundary
        if (onVisemePulse) {
          pulseInterval = setInterval(() => {
            const randomIntensity = 0.4 + Math.random() * 0.6;
            onVisemePulse(randomIntensity);
          }, 110);
        }
      };
    }

    // Syllable / word boundary for real speech synchronization
    utterance.onboundary = (event: any) => {
      if (onVisemePulse) {
        onVisemePulse(0.9);
      }
    };

    const cleanup = () => {
      if (pulseInterval) {
        clearInterval(pulseInterval);
        pulseInterval = null;
      }
      if (onVisemePulse) onVisemePulse(0);
      if (onEnd) onEnd();
    };

    utterance.onend = cleanup;
    utterance.onerror = cleanup;

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Speech synthesis error:', err);
    if (onEnd) onEnd();
  }
}

export const stopCoachSpeech = () => {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  }
};

export function repeatLastCoachMessage(
  genderOrOnStart?: 'male' | 'female' | (() => void),
  onStartOrOnEnd?: (() => void),
  onEndOrOnViseme?: (() => void) | ((intensity: number) => void),
  maybeViseme?: (intensity: number) => void
): void {
  let gender: 'male' | 'female' = 'male';
  let onStart: (() => void) | undefined;
  let onEnd: (() => void) | undefined;
  let onVisemePulse: ((intensity: number) => void) | undefined;

  if (typeof genderOrOnStart === 'function') {
    onStart = genderOrOnStart;
    onEnd = onStartOrOnEnd;
    onVisemePulse = onEndOrOnViseme as ((intensity: number) => void) | undefined;
    gender = lastSpokenCoachGender || 'male';
  } else {
    gender = genderOrOnStart || lastSpokenCoachGender || 'male';
    onStart = onStartOrOnEnd;
    onEnd = onEndOrOnViseme as (() => void) | undefined;
    onVisemePulse = maybeViseme;
  }

  if (lastSpokenText) {
    speakCoachReply(lastSpokenText, gender, onStart, onEnd, onVisemePulse);
  }
}
