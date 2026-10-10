import React, { useState, useRef, useEffect } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { ChatMessage } from '../types';
import { 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  AlertCircle, 
  Flame, 
  Footprints, 
  Utensils, 
  RefreshCw,
  Crown,
  Lock
} from 'lucide-react';

export const AIAssistantDrawer: React.FC = () => {
  const {
    isAssistantOpen,
    setIsAssistantOpen,
    userProfile,
    consumedCalories,
    targetCalories,
    remainingCalories,
    totalActivityBurn,
    dayLog,
    bmr,
    baseTdee,
    isPro,
    openPaywall,
  } = useVitalia();

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userQuestionsCount, setUserQuestionsCount] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `¡Hola, ${userProfile.name || 'atleta'}! Soy tu asistente inteligente de Vitalia. Conozco tus registros de hoy: has consumido **${consumedCalories} kcal** de tu meta de **${targetCalories} kcal** (te quedan **${remainingCalories} kcal**), y has sumado **${dayLog.steps.toLocaleString('es-ES')} pasos**. ¿En qué puedo orientarte hoy?`,
          timestamp: 'Ahora',
        },
      ]);
    }
  }, [userProfile.name, consumedCalories, targetCalories, remainingCalories, dayLog.steps, messages.length]);

  useEffect(() => {
    if (isAssistantOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isAssistantOpen]);

  if (!isAssistantOpen) return null;

  const quickPrompts = [
    '¿Cuántas calorías me quedan hoy?',
    '¿Qué puedo cenar ligero con alta proteína?',
    '¿Qué ejercicio puedo hacer mañana?',
    'Hoy he caminado 8.000 pasos, ¿qué gasto supone?',
    '¿Cómo compenso si me paso un poco de calorías?',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    if (!isPro && userQuestionsCount >= 1) {
      openPaywall('ai_coach');
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserQuestionsCount((c) => c + 1);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          context: {
            userName: userProfile.name,
            goal: userProfile.goal === 'lose_fat' ? 'Perder grasa' : userProfile.goal === 'gain_muscle' ? 'Ganar masa muscular' : 'Mantener peso',
            targetCalories,
            consumedCalories,
            burnedCalories: totalActivityBurn,
            remainingCalories,
            steps: dayLog.steps,
            bmr,
            tdee: baseTdee,
            weight: userProfile.weight,
          },
        }),
      });

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Aquí tienes una recomendación adaptada a tu plan diario.',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'No he podido procesar la respuesta en este momento. Por favor, intenta de nuevo en unos segundos.',
          timestamp: 'Ahora',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FAF9F7] w-full max-w-md h-full shadow-2xl flex flex-col border-l border-stone-200 overflow-hidden">
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-stone-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="/src/assets/images/coach_alex_hero_1791588316905.jpg"
                alt="Coach Alex"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-2xl object-cover border-2 border-[#00E599]/40 shadow-xs"
              />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#00E599] border-2 border-black rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold font-heading text-base text-[#181C1A]">Coach Alex</h3>
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-[#1E3A2F] px-2 py-0.5 rounded-full">
                  En línea
                </span>
              </div>
              <p className="text-xs text-stone-500">Vitalia Coach • Entrenador Personal</p>
            </div>
          </div>

          <button
            onClick={() => setIsAssistantOpen(false)}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition"
            aria-label="Cerrar asistente"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live contextual badge header */}
        <div className="px-4 py-2.5 bg-[#F1EFEA] border-b border-stone-200/80 flex items-center justify-between text-xs text-stone-600">
          <span className="flex items-center gap-1 font-medium">
            <Flame className="w-3.5 h-3.5 text-emerald-700" />
            Restantes: <strong className="text-emerald-900">{remainingCalories} kcal</strong>
          </span>
          <span className="flex items-center gap-1 font-medium">
            <Footprints className="w-3.5 h-3.5 text-emerald-700" />
            Pasos: <strong className="text-stone-800">{dayLog.steps.toLocaleString('es-ES')}</strong>
          </span>
        </div>

        {/* Chat message stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <img
                  src="/src/assets/images/coach_alex_hero_1791588316905.jpg"
                  alt="Coach Alex"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-xl object-cover shrink-0 mt-0.5 border border-[#00E599]/30"
                />
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                  msg.role === 'user'
                    ? 'bg-[#2D5A43] text-white rounded-tr-xs'
                    : 'bg-white text-stone-800 border border-stone-200/80 rounded-tl-xs'
                }`}
              >
                <div className="whitespace-pre-line">{msg.content}</div>
                <div
                  className={`text-[10px] mt-1 text-right ${
                    msg.role === 'user' ? 'text-emerald-200' : 'text-stone-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-xl bg-stone-300 text-stone-700 flex items-center justify-center shrink-0 mt-0.5 text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2.5 justify-start">
              <div className="w-7 h-7 rounded-xl bg-[#2D5A43] text-white flex items-center justify-center shrink-0 text-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-stone-200 p-3 rounded-2xl rounded-tl-xs flex items-center gap-2 text-xs text-stone-500">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2D5A43]" />
                <span>Analizando tus datos y redactando respuesta...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick prompt suggestions */}
        <div className="px-4 py-2 border-t border-stone-200/60 bg-[#FAF9F7] overflow-x-auto">
          <div className="flex gap-1.5 pb-1">
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={isLoading}
                className="whitespace-nowrap text-[11px] bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 rounded-xl px-2.5 py-1.5 transition shrink-0"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Mandatory Health Disclaimer */}
        <div className="px-4 py-2 bg-stone-100/90 border-t border-stone-200 flex items-center gap-2 text-[10px] text-stone-500">
          <AlertCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <span>
            Estimaciones orientativas. Vitalia AI no sustituye el diagnóstico ni consejo médico profesional.
          </span>
        </div>

        {/* Input bar */}
        <div className="p-3 border-t border-stone-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Pregúntale a Vitalia sobre comidas o entrenamiento..."
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="w-10 h-10 rounded-2xl bg-[#2D5A43] disabled:opacity-40 text-white flex items-center justify-center hover:bg-[#234735] transition shrink-0 shadow-xs"
              aria-label="Enviar mensaje"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
