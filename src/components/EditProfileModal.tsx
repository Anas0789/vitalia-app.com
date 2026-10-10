import React, { useState, useEffect } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  X, 
  Check, 
  User, 
  Target, 
  Dumbbell, 
  Scale, 
  Ruler, 
  Calendar, 
  Building2, 
  Home, 
  Shuffle, 
  Flame, 
  Zap,
  Volume2,
  Sparkles
} from 'lucide-react';
import { Goal, UserFitnessLevel, WorkoutPreference, WorkoutLocation, Gender, CoachGender } from '../types';
import { speakCoachReply, stopCoachSpeech } from '../utils/coachVoice';

export const EditProfileModal: React.FC = () => {
  const { 
    userProfile, 
    updateProfile, 
    isEditProfileOpen, 
    setIsEditProfileOpen 
  } = useVitalia();

  const [name, setName] = useState(userProfile.name || '');
  const [gender, setGender] = useState<Gender>(userProfile.gender || 'male');
  const [preferredCoach, setPreferredCoach] = useState<CoachGender>(
    userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male')
  );
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [goal, setGoal] = useState<Goal>(userProfile.goal || 'lose_fat');
  const [fitnessLevel, setFitnessLevel] = useState<UserFitnessLevel>(userProfile.fitnessLevel || 'Principiante');
  const [weight, setWeight] = useState<string>(String(userProfile.weight || 70));
  const [height, setHeight] = useState<string>(String(userProfile.height || 175));
  const [trainingDays, setTrainingDays] = useState<number>(userProfile.trainingDaysPerWeek || 4);
  const [workoutPreference, setWorkoutPreference] = useState<WorkoutPreference>(userProfile.workoutPreference || 'mixto');
  const [workoutLocation, setWorkoutLocation] = useState<WorkoutLocation>(userProfile.workoutLocation || 'gym');

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync state whenever modal opens or userProfile changes
  useEffect(() => {
    if (isEditProfileOpen) {
      setName(userProfile.name || '');
      setGender(userProfile.gender || 'male');
      setPreferredCoach(userProfile.preferredCoach || (userProfile.gender === 'female' ? 'female' : 'male'));
      setGoal(userProfile.goal || 'lose_fat');
      setFitnessLevel(userProfile.fitnessLevel || 'Principiante');
      setWeight(String(userProfile.weight || 70));
      setHeight(String(userProfile.height || 175));
      setTrainingDays(userProfile.trainingDaysPerWeek || 4);
      setWorkoutPreference(userProfile.workoutPreference || 'mixto');
      setWorkoutLocation(userProfile.workoutLocation || 'gym');
      setSavedSuccess(false);
      setErrorMsg('');
      setIsPlayingPreview(false);
    }
  }, [isEditProfileOpen, userProfile]);

  const handleGenderChange = (newGender: Gender) => {
    setGender(newGender);
    // Automatically assign matching coach default unless user intentionally picks another
    setPreferredCoach(newGender === 'female' ? 'female' : 'male');
  };

  const handlePreviewVoice = (coachType: CoachGender) => {
    stopCoachSpeech();
    setIsPlayingPreview(true);
    const text = coachType === 'female'
      ? '¡Hola! Soy Elena, tu entrenadora personal en Vitalia. Hoy vamos a darlo todo juntos.'
      : '¡Hola! Soy Alex, tu entrenador personal en Vitalia. Vamos con energía a superar tu récord.';
    speakCoachReply(
      text,
      coachType,
      undefined,
      () => setIsPlayingPreview(false)
    );
  };

  if (!isEditProfileOpen) {
    return null;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('El nombre no puede estar vacío.');
      return;
    }

    const numWeight = parseFloat(weight);
    if (isNaN(numWeight) || numWeight < 30 || numWeight > 250) {
      setErrorMsg('Introduce un peso válido entre 30 y 250 kg.');
      return;
    }

    const numHeight = parseInt(height, 10);
    if (isNaN(numHeight) || numHeight < 100 || numHeight > 240) {
      setErrorMsg('Introduce una altura válida entre 100 y 240 cm.');
      return;
    }

    updateProfile({
      name: name.trim(),
      gender,
      preferredCoach,
      goal,
      fitnessLevel,
      weight: numWeight,
      height: numHeight,
      trainingDaysPerWeek: trainingDays,
      workoutPreference,
      workoutLocation,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setIsEditProfileOpen(false);
      setSavedSuccess(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="w-full sm:max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-stone-900">
              Editar perfil
            </h3>
            <p className="text-xs text-stone-500">
              Modifica tus variables y actualiza VITALIA automáticamente
            </p>
          </div>
          <button
            onClick={() => setIsEditProfileOpen(false)}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSave} className="p-5 space-y-5 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* 1. Nombre */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#2D5A43]" />
              ¿Cómo te llamas?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full px-4 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
            />
          </div>

          {/* 1.5 Género del Atleta */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5 flex items-center justify-between">
              <span>Género del Atleta</span>
              <span className="text-[10px] text-stone-400 font-normal">Asigna tu entrenador por defecto</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleGenderChange('male')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-2 cursor-pointer ${
                  gender === 'male'
                    ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                    : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <span>Masculino</span>
                {gender === 'male' && <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleGenderChange('female')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-2 cursor-pointer ${
                  gender === 'female'
                    ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                    : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <span>Femenino</span>
                {gender === 'female' && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* 1.8 Selección del Entrenador Virtual VITALIA */}
          <div className="bg-[#121915] p-3.5 rounded-2xl border border-[#00E599]/30 text-white space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#00E599] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#00E599]" />
                <span>Entrenador Personal Virtual</span>
              </label>
              <span className="text-[10px] text-stone-400">Voz y personaje</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Option Alex */}
              <div 
                onClick={() => setPreferredCoach('male')}
                className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                  preferredCoach === 'male'
                    ? 'bg-[#1D2B23] border-[#00E599] text-white ring-1 ring-[#00E599]'
                    : 'bg-[#161D19] border-white/10 text-stone-300 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <img 
                    src="/src/assets/images/coach_alex_hero_1791588316905.jpg" 
                    alt="Coach Alex"
                    className="w-10 h-10 rounded-lg object-cover border border-white/20"
                  />
                  <div>
                    <h5 className="text-xs font-extrabold text-white">Coach Alex</h5>
                    <span className="text-[10px] text-[#00E599]">Hombre • Voz natural</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreviewVoice('male');
                  }}
                  className="w-full py-1 px-2 rounded-lg bg-black/40 hover:bg-black/60 text-[10px] font-bold text-stone-200 border border-white/10 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3 text-[#00E599]" />
                  <span>Probar voz</span>
                </button>
              </div>

              {/* Option Elena */}
              <div 
                onClick={() => setPreferredCoach('female')}
                className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                  preferredCoach === 'female'
                    ? 'bg-[#1D2B23] border-[#00E599] text-white ring-1 ring-[#00E599]'
                    : 'bg-[#161D19] border-white/10 text-stone-300 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <img 
                    src="/src/assets/images/coach_elena_hero_1791622064581.jpg" 
                    alt="Coach Elena"
                    className="w-10 h-10 rounded-lg object-cover border border-white/20"
                  />
                  <div>
                    <h5 className="text-xs font-extrabold text-white">Coach Elena</h5>
                    <span className="text-[10px] text-[#00E599]">Mujer • Voz natural</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreviewVoice('female');
                  }}
                  className="w-full py-1 px-2 rounded-lg bg-black/40 hover:bg-black/60 text-[10px] font-bold text-stone-200 border border-white/10 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3 text-[#00E599]" />
                  <span>Probar voz</span>
                </button>
              </div>
            </div>
          </div>

          {/* 2. Objetivo */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#2D5A43]" />
              Objetivo
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'gain_muscle' as Goal, label: '💪 Ganar músculo' },
                { id: 'lose_fat' as Goal, label: '🔥 Perder grasa' },
                { id: 'fitness' as Goal, label: '⚡ Condición física' },
                { id: 'maintain' as Goal, label: '⚖️ Mantenerme' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition border text-left flex items-center justify-between cursor-pointer ${
                    goal === g.id
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span>{g.label}</span>
                  {goal === g.id && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Nivel */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5">
              Nivel
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Principiante', 'Intermedio', 'Avanzado'] as UserFitnessLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFitnessLevel(lvl)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    fitnessLevel === lvl
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Peso & Altura */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-[#2D5A43]" />
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="250"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-[#2D5A43]" />
                Altura (cm)
              </label>
              <input
                type="number"
                min="100"
                max="240"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9F7] border border-stone-200 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A43]/40"
              />
            </div>
          </div>

          {/* 5. Días de entrenamiento */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#2D5A43]" />
              Días de entrenamiento por semana ({trainingDays} días)
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setTrainingDays(num)}
                  className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    trainingDays === num
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Tipo de entrenamiento */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5 text-[#2D5A43]" />
              Tipo de entrenamiento preferido
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fuerza' as WorkoutPreference, label: 'Fuerza' },
                { id: 'cardio' as WorkoutPreference, label: 'Cardio' },
                { id: 'mixto' as WorkoutPreference, label: 'Mixto' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWorkoutPreference(t.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    workoutPreference === t.id
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Lugar de entrenamiento */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1.5">
              Lugar de entrenamiento
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'gym' as WorkoutLocation, label: 'Gimnasio' },
                { id: 'casa' as WorkoutLocation, label: 'Casa' },
                { id: 'ambos' as WorkoutLocation, label: 'Ambos' },
              ].map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setWorkoutLocation(loc.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    workoutLocation === loc.id
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : 'bg-[#FAF9F7] text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>¡Cambios guardados!</span>
                </>
              ) : (
                <span>Guardar cambios</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
