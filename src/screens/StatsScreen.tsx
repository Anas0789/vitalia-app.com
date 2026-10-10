import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { PAST_WEEK_STATS } from '../data/initialData';
import { 
  TrendingUp, 
  Flame, 
  Footprints, 
  Clock, 
  Scale, 
  Calendar, 
  Check, 
  ChevronRight,
  ArrowUpRight,
  Lock
} from 'lucide-react';

export const StatsScreen: React.FC = () => {
  const {
    userProfile,
    dayLog,
    consumedCalories,
    exerciseBurnedCalories,
    updateWeight,
    isPro,
    openPaywall,
  } = useVitalia();

  const [periodTab, setPeriodTab] = useState<'semana' | 'mes' | 'ano'>('semana');
  const [metricTab, setMetricTab] = useState<'calorias' | 'pasos' | 'peso'>('calorias');
  const [newWeightInput, setNewWeightInput] = useState(userProfile.weight.toString());
  const [showWeightModal, setShowWeightModal] = useState(false);

  // Update today's data in the chart
  const chartData = PAST_WEEK_STATS.map((item) => {
    if (item.day === 'Hoy') {
      return {
        ...item,
        caloriesIn: consumedCalories,
        caloriesBurned: exerciseBurnedCalories,
        steps: dayLog.steps,
        weight: userProfile.weight,
      };
    }
    return item;
  });

  // Calculate Averages based on actual logged days
  const activeDaysWithCalories = chartData.filter((d) => d.caloriesIn > 0);
  const avgCalories = activeDaysWithCalories.length > 0
    ? Math.round(activeDaysWithCalories.reduce((acc, d) => acc + d.caloriesIn, 0) / activeDaysWithCalories.length)
    : 0;

  const activeDaysWithSteps = chartData.filter((d) => d.steps > 0);
  const avgSteps = activeDaysWithSteps.length > 0
    ? Math.round(activeDaysWithSteps.reduce((acc, d) => acc + d.steps, 0) / activeDaysWithSteps.length)
    : 0;

  const totalExerciseMins = dayLog.exercises.reduce((acc, ex) => acc + ex.durationMinutes, 0);

  const formatExerciseTime = (totalMinutes: number) => {
    if (totalMinutes === 0) return '0 min';
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours === 0) return `${mins} min`;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(newWeightInput);
    if (!isNaN(w) && w > 30 && w < 300) {
      updateWeight(w);
      setShowWeightModal(false);
    }
  };

  const maxCal = Math.max(...chartData.map((d) => d.caloriesIn), 2400);

  return (
    <div className="space-y-6 pb-24">
      
      {/* Title */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#181C1A]">
            Estadísticas y Progreso
          </h1>
          <p className="text-xs sm:text-sm text-[#58645E] mt-0.5">
            Evolución de ingesta, actividad, pasos y peso corporal
          </p>
        </div>

        <button
          onClick={() => setShowWeightModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-stone-200 text-stone-800 text-xs font-semibold hover:border-[#2D5A43] hover:text-[#2D5A43] transition shadow-xs"
        >
          <Scale className="w-4 h-4 text-[#2D5A43]" />
          <span>Registrar peso</span>
        </button>
      </div>

      {/* Period tabs requested in prompt: Semana, Mes, Año */}
      <div className="flex p-1 bg-stone-200/60 rounded-2xl">
        {(['semana', 'mes', 'ano'] as const).map((tab) => {
          const isGated = tab !== 'semana' && !isPro;
          return (
            <button
              key={tab}
              onClick={() => {
                if (isGated) {
                  openPaywall('advanced_stats');
                } else {
                  setPeriodTab(tab);
                }
              }}
              className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold capitalize transition flex items-center justify-center gap-1 ${
                periodTab === tab
                  ? 'bg-white text-[#181C1A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>{tab === 'ano' ? 'Año' : tab}</span>
              {isGated && <Lock className="w-3 h-3 text-amber-500" />}
            </button>
          );
        })}
      </div>

      {/* Three Top Metric Averages requested in prompt */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* Promedio de calorías */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs">
          <div className="flex items-center gap-1 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-emerald-600" />
            <span>Prom. Calorías</span>
          </div>
          <div className="mt-2">
            <span className="text-lg sm:text-2xl font-bold font-heading text-[#181C1A]">
              {avgCalories.toLocaleString('es-ES')}
            </span>
            <span className="text-[11px] text-stone-500 block">kcal / día</span>
          </div>
        </div>

        {/* Promedio de pasos */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs">
          <div className="flex items-center gap-1 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
            <Footprints className="w-3.5 h-3.5 text-emerald-600" />
            <span>Prom. Pasos</span>
          </div>
          <div className="mt-2">
            <span className="text-lg sm:text-2xl font-bold font-heading text-[#181C1A]">
              {avgSteps.toLocaleString('es-ES')}
            </span>
            <span className="text-[11px] text-stone-500 block">pasos / día</span>
          </div>
        </div>

        {/* Tiempo total de ejercicio */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/70 shadow-xs">
          <div className="flex items-center gap-1 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Ejercicio</span>
          </div>
          <div className="mt-2">
            <span className="text-lg sm:text-2xl font-bold font-heading text-[#181C1A]">
              {formatExerciseTime(totalExerciseMins)}
            </span>
            <span className="text-[11px] text-stone-500 block">hoy / esta semana</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Graph Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/70 shadow-xs space-y-4">
        
        {/* Metric Selector pills */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5 p-1 bg-stone-100 rounded-xl text-xs">
            <button
              onClick={() => setMetricTab('calorias')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                metricTab === 'calorias' ? 'bg-white text-[#2D5A43] shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Calorías
            </button>
            <button
              onClick={() => setMetricTab('pasos')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                metricTab === 'pasos' ? 'bg-white text-[#2D5A43] shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Pasos
            </button>
            <button
              onClick={() => setMetricTab('peso')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                metricTab === 'peso' ? 'bg-white text-[#2D5A43] shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Peso (kg)
            </button>
          </div>

          <span className="text-xs text-stone-400">
            {periodTab === 'semana' ? 'Últimos 7 días' : periodTab === 'mes' ? 'Último mes' : 'Último año'}
          </span>
        </div>

        {/* 1. CHART: CALORÍAS */}
        {metricTab === 'calorias' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-end justify-between gap-2 h-44 pt-4 px-2">
              {chartData.map((d, idx) => {
                const heightPercent = Math.min(100, Math.round((d.caloriesIn / maxCal) * 100));
                const isToday = d.day === 'Hoy';
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <span className="text-[10px] font-bold text-stone-600 mb-1 opacity-0 group-hover:opacity-100 transition">
                      {d.caloriesIn}
                    </span>
                    <div className="w-full max-w-[28px] h-full flex items-end">
                      <div
                        className={`w-full rounded-xl transition-all duration-700 ${
                          isToday ? 'bg-[#2D5A43]' : 'bg-[#C2D6CA] group-hover:bg-[#2D5A43]'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className={`text-[11px] mt-2 font-semibold ${isToday ? 'text-[#2D5A43] font-bold' : 'text-stone-500'}`}>
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-6 pt-2 border-t border-stone-100 text-xs text-stone-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#2D5A43]" />
                Calorías ingeridas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#E5E3DC]" />
                Objetivo ({userProfile.customTargetCalories || 2200} kcal)
              </span>
            </div>
          </div>
        )}

        {/* 2. CHART: PASOS */}
        {metricTab === 'pasos' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-end justify-between gap-2 h-44 pt-4 px-2">
              {chartData.map((d, idx) => {
                const heightPercent = Math.min(100, Math.round((d.steps / 12000) * 100));
                const isToday = d.day === 'Hoy';
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <span className="text-[10px] font-bold text-stone-600 mb-1 opacity-0 group-hover:opacity-100 transition">
                      {d.steps}
                    </span>
                    <div className="w-full max-w-[28px] h-full flex items-end">
                      <div
                        className={`w-full rounded-xl transition-all duration-700 ${
                          isToday ? 'bg-emerald-600' : 'bg-emerald-200 group-hover:bg-emerald-600'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className={`text-[11px] mt-2 font-semibold ${isToday ? 'text-emerald-700 font-bold' : 'text-stone-500'}`}>
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-2 pt-2 border-t border-stone-100 text-xs text-stone-500">
              <Footprints className="w-3.5 h-3.5 text-emerald-600" />
              <span>Meta diaria: 10.000 pasos</span>
            </div>
          </div>
        )}

        {/* 3. CHART: PESO REGISTRADO */}
        {metricTab === 'peso' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-end justify-between gap-2 h-44 pt-4 px-2">
              {chartData.map((d, idx) => {
                const minW = 73.0;
                const maxW = 74.5;
                const heightPercent = Math.min(100, Math.max(20, Math.round(((d.weight - minW) / (maxW - minW)) * 100)));
                const isToday = d.day === 'Hoy';
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <span className="text-[10px] font-bold text-stone-600 mb-1 opacity-0 group-hover:opacity-100 transition">
                      {d.weight} kg
                    </span>
                    <div className="w-full max-w-[28px] h-full flex items-end">
                      <div
                        className={`w-full rounded-xl transition-all duration-700 ${
                          isToday ? 'bg-stone-800' : 'bg-stone-300 group-hover:bg-stone-800'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className={`text-[11px] mt-2 font-semibold ${isToday ? 'text-stone-900 font-bold' : 'text-stone-500'}`}>
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs text-stone-500">
              <span>Peso inicial: 74.2 kg</span>
              <span className="font-bold text-emerald-800">Tendencia: -0.7 kg</span>
              <span>Peso hoy: {userProfile.weight} kg</span>
            </div>
          </div>
        )}

      </div>

      {/* Weight Modal */}
      {showWeightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-stone-200 shadow-2xl">
            <h3 className="text-base font-bold font-heading text-[#181C1A]">Registrar peso de hoy</h3>
            <form onSubmit={handleSaveWeight} className="space-y-3">
              <div>
                <label className="text-xs text-stone-500 block mb-1">Peso en kilogramos (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newWeightInput}
                  onChange={(e) => setNewWeightInput(e.target.value)}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-bold text-lg text-center"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowWeightModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-stone-600 bg-stone-100 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold text-white bg-[#2D5A43] rounded-xl hover:bg-[#234735]"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
