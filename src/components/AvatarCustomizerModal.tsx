import React, { useState } from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { PersonalAvatar3D } from './PersonalAvatar3D';
import { AvatarCustomization } from '../types';
import { 
  X, 
  Check, 
  Sparkles, 
  Shirt, 
  Palette, 
  Watch, 
  Activity, 
  Award,
  Crown
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AvatarCustomizerModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { userAccount, updateAvatarCustomization, isPro, openPaywall } = useVitalia();

  const current = userAccount.avatarCustomization || {
    gender: 'male',
    skinTone: '#E0AC69',
    outfitStyle: 'vital_emerald',
    tshirtColor: '#1E3A2F',
    pantsColor: '#181C1A',
    shoesColor: '#EBE8E1',
    accessory: 'smartband',
    pose: 'athletic_ready',
  };

  const [activeTab, setActiveTab] = useState<'outfit' | 'colors' | 'accessories' | 'pose'>('outfit');
  const [draft, setDraft] = useState<AvatarCustomization>({ ...current });
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const outfitPresets = [
    {
      id: 'vital_emerald' as const,
      name: 'Vitalia Classic',
      tshirt: '#1E3A2F',
      pants: '#181C1A',
      shoes: '#EBE8E1',
      desc: 'Verde esmeralda icónico con acentos neutros premium',
      isProOnly: false,
    },
    {
      id: 'stealth_dark' as const,
      name: 'Stealth Negro Mate',
      tshirt: '#18181B',
      pants: '#09090B',
      shoes: '#27272A',
      desc: 'Look nocturno deportivo minimalista y sobrio',
      isProOnly: false,
    },
    {
      id: 'technical_pro' as const,
      name: 'Atleta Élite Pro',
      tshirt: '#065F46',
      pants: '#1F2937',
      shoes: '#F3F4F6',
      desc: 'Combinación aerodinámica de competición',
      isProOnly: true,
    },
    {
      id: 'urban_hoodie' as const,
      name: 'Heavyweight Fit',
      tshirt: '#374151',
      pants: '#111827',
      shoes: '#E5E7EB',
      desc: 'Tejido pesado urbano para calentamiento',
      isProOnly: true,
    },
  ];

  const skinTones = [
    { color: '#FFE0BD', label: 'Claro' },
    { color: '#F1C27D', label: 'Medio Claro' },
    { color: '#E0AC69', label: 'Bronceado' },
    { color: '#C68642', label: 'Cálido' },
    { color: '#8D5524', label: 'Oscuro' },
  ];

  const accessories = [
    { id: 'none' as const, label: 'Ninguno', icon: '—' },
    { id: 'smartband' as const, label: 'Smartband VITALIA', icon: '⌚' },
    { id: 'sweatband' as const, label: 'Cinta deportiva', icon: '🏃' },
    { id: 'lifting_belt' as const, label: 'Cinturón Powerlifting', icon: '🏋️', isProOnly: true },
    { id: 'earphones' as const, label: 'Auriculares Pro', icon: '🎧', isProOnly: true },
  ];

  const poses = [
    { id: 'athletic_ready' as const, label: 'Atleta en guardia', desc: 'Postura neutra simétrica' },
    { id: 'arms_crossed' as const, label: 'Brazos cruzados', desc: 'Firmeza y confianza' },
    { id: 'champion' as const, label: 'Victoria / Campeón', desc: 'Celebración de hitos' },
  ];

  const handleSelectOutfit = (preset: typeof outfitPresets[0]) => {
    if (preset.isProOnly && !isPro) {
      openPaywall('avatar_pro');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      outfitStyle: preset.id,
      tshirtColor: preset.tshirt,
      pantsColor: preset.pants,
      shoesColor: preset.shoes,
    }));
  };

  const handleSave = () => {
    updateAvatarCustomization(draft);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="w-full sm:max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Mi Avatar Personal 3D</span>
            </h3>
            <p className="text-xs text-stone-500">
              Personaliza tu personaje atlético y muestra tu progreso
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          
          {/* Avatar Live Preview */}
          <div className="bg-gradient-to-b from-[#F5F8F6] to-white rounded-3xl p-4 border border-stone-200/70 shadow-inner flex flex-col items-center justify-center">
            <PersonalAvatar3D
              customization={draft}
              level={userAccount.level}
              levelTitle={userAccount.levelTitle}
              streak={userAccount.streak}
              size="lg"
            />
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-2xl">
            {[
              { id: 'outfit', label: 'Estilo', icon: Shirt },
              { id: 'colors', label: 'Tono & Color', icon: Palette },
              { id: 'accessories', label: 'Accesorios', icon: Watch },
              { id: 'pose', label: 'Pose', icon: Activity },
            ].map((t) => {
              const Icon = t.icon;
              const isSelected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#1E3A2F] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OUTFIT PRESETS */}
          {activeTab === 'outfit' && (
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                Conjuntos de entrenamiento
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {outfitPresets.map((preset) => {
                  const isSelected = draft.outfitStyle === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectOutfit(preset)}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer relative ${
                        isSelected
                          ? 'border-[#2D5A43] bg-emerald-50/60 shadow-xs'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      {preset.isProOnly && (
                        <span className="absolute top-2.5 right-2.5 text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Crown className="w-2.5 h-2.5 text-amber-600 fill-amber-600" />
                          PRO
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <div className="w-4 h-4 rounded-full border border-stone-300" style={{ backgroundColor: preset.tshirt }} />
                        <div className="w-4 h-4 rounded-full border border-stone-300" style={{ backgroundColor: preset.pants }} />
                        <div className="w-4 h-4 rounded-full border border-stone-300" style={{ backgroundColor: preset.shoes }} />
                      </div>
                      <strong className="text-xs font-bold text-stone-900 block">{preset.name}</strong>
                      <p className="text-[10px] text-stone-500 mt-0.5 line-clamp-1">{preset.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: TONO & PIEL */}
          {activeTab === 'colors' && (
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2">
                  Tono de piel
                </span>
                <div className="flex items-center gap-3">
                  {skinTones.map((st) => (
                    <button
                      key={st.color}
                      onClick={() => setDraft((p) => ({ ...p, skinTone: st.color }))}
                      className={`w-10 h-10 rounded-2xl transition border-2 flex items-center justify-center cursor-pointer ${
                        draft.skinTone === st.color ? 'border-[#2D5A43] scale-110 shadow-sm' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: st.color }}
                      title={st.label}
                    >
                      {draft.skinTone === st.color && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2">
                  Color de camiseta
                </span>
                <div className="flex items-center gap-2.5">
                  {['#1E3A2F', '#18181B', '#065F46', '#2563EB', '#DC2626', '#E5E7EB'].map((col) => (
                    <button
                      key={col}
                      onClick={() => setDraft((p) => ({ ...p, tshirtColor: col }))}
                      className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center cursor-pointer ${
                        draft.tshirtColor === col ? 'border-[#2D5A43] scale-105' : 'border-stone-200'
                      }`}
                      style={{ backgroundColor: col }}
                    >
                      {draft.tshirtColor === col && <Check className="w-3.5 h-3.5 text-white drop-shadow-md" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ACCESORIOS */}
          {activeTab === 'accessories' && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                Accesorios de entrenamiento
              </span>
              <div className="space-y-2">
                {accessories.map((acc) => {
                  const isSelected = draft.accessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => {
                        if (acc.isProOnly && !isPro) {
                          openPaywall('avatar_pro');
                          return;
                        }
                        setDraft((p) => ({ ...p, accessory: acc.id }));
                      }}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/70 border-[#2D5A43]'
                          : 'bg-white border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{acc.icon}</span>
                        <div>
                          <strong className="text-xs font-bold text-stone-900 block">{acc.label}</strong>
                          {acc.isProOnly && (
                            <span className="text-[10px] text-amber-700 font-semibold flex items-center gap-1">
                              <Crown className="w-2.5 h-2.5 fill-amber-600" />
                              Exclusivo Vitalia PRO
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#2D5A43]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: POSES */}
          {activeTab === 'pose' && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                Postura del modelo
              </span>
              <div className="space-y-2">
                {poses.map((p) => {
                  const isSelected = draft.pose === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setDraft((prev) => ({ ...prev, pose: p.id }))}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/70 border-[#2D5A43]'
                          : 'bg-white border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div>
                        <strong className="text-xs font-bold text-stone-900 block">{p.label}</strong>
                        <span className="text-[11px] text-stone-500">{p.desc}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#2D5A43]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Save Action Button */}
          <div className="pt-2">
            <button
              onClick={handleSave}
              className="w-full py-4 rounded-2xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white font-bold text-sm transition shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>¡Avatar guardado!</span>
                </>
              ) : (
                <span>Guardar cambios de avatar</span>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
