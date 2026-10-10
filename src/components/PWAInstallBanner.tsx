import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Smartphone, Download, Share2, X, CheckCircle2, Sparkles } from 'lucide-react';

export const PWAInstallBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // If already installed in standalone mode or user dismissed this session
  if (isInstalled || dismissed) {
    return null;
  }

  // If compact version (for ProfileScreen or TopHeader)
  if (compact) {
    return (
      <>
        <div className="bg-emerald-900/10 border border-emerald-700/20 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E3A2F] to-[#2D5A43] flex items-center justify-center text-white shadow-sm flex-shrink-0">
              <Smartphone className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                Instalar VITALIA App
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full">iOS & Android</span>
              </h4>
              <p className="text-xs text-stone-500">Úsala a pantalla completa con acceso rápido y sin conexión</p>
            </div>
          </div>

          {isInstallable ? (
            <button
              onClick={install}
              className="px-3.5 py-2 rounded-xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Instalar
            </button>
          ) : isIOS ? (
            <button
              onClick={() => setShowIOSGuide(true)}
              className="px-3.5 py-2 rounded-xl bg-[#1E3A2F] hover:bg-[#2D5A43] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              iPhone / iPad
            </button>
          ) : (
            <button
              onClick={() => setShowIOSGuide(true)}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Cómo instalar
            </button>
          )}
        </div>

        {/* Modal Guía iOS & General */}
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-stone-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#1E3A2F] text-emerald-300 flex items-center justify-center font-bold text-xs">
                    V
                  </div>
                  <h3 className="text-base font-bold text-stone-900">Instalar VITALIA en tu móvil</h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-full text-stone-400 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5 text-xs text-stone-600">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <strong className="text-stone-900 block font-semibold">Toca el botón Compartir</strong>
                    En Safari de iPhone pulsa el icono <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> en la barra inferior (o el menú ⋮ en Chrome Android).
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <strong className="text-stone-900 block font-semibold">Añadir a pantalla de inicio</strong>
                    Desplaza la lista y selecciona <strong>"Añadir a pantalla de inicio"</strong> o <strong>"Instalar aplicación"</strong>.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <strong className="text-stone-900 block font-semibold">Disfruta de la experiencia nativa</strong>
                    Icono con soporte táctil, pantalla completa, notificaciones locales y sin barras de navegador.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#1E3A2F] py-2.5 text-xs font-semibold text-white hover:bg-[#2D5A43] transition cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Floating banner or card
  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#142820] to-[#1E3A2F] text-white p-4 shadow-md border border-emerald-900/50">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-2.5 right-2.5 text-emerald-300/70 hover:text-white p-1 rounded-full cursor-pointer"
          aria-label="Cerrar banner"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 flex-shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> App Móvil
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">Instala VITALIA en tu iPhone o Android</h4>
            <p className="text-xs text-stone-300 leading-relaxed">
              Rápida, fluida a pantalla completa y con todas tus rutinas y calorías disponibles al instante.
            </p>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-emerald-800/60 flex items-center justify-between gap-2">
          <span className="text-[11px] text-emerald-200/80 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Sin ocupar espacio
          </span>

          {isInstallable ? (
            <button
              onClick={install}
              className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#142820] font-bold text-xs transition shadow-sm active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Instalar ahora
            </button>
          ) : (
            <button
              onClick={() => setShowIOSGuide(true)}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs transition border border-white/20 flex items-center gap-1.5 cursor-pointer"
            >
              {isIOS ? 'Instalar en iPhone' : 'Instrucciones'}
            </button>
          )}
        </div>
      </div>

      {/* Guía Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#1E3A2F] text-emerald-300 flex items-center justify-center font-bold text-xs">
                  V
                </div>
                <h3 className="text-base font-bold text-stone-900">Instalación en {isIOS ? 'iPhone / iPad' : 'tu dispositivo'}</h3>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 rounded-full text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-stone-600">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <strong className="text-stone-900 block font-semibold">Pulsa Compartir / Menú</strong>
                  En Safari pulsa el botón Compartir <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> o en Chrome pulsa los 3 puntos ⋮ arriba a la derecha.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <strong className="text-stone-900 block font-semibold">Añadir a pantalla de inicio</strong>
                  Busca la opción <strong>"Añadir a pantalla de inicio"</strong>.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <strong className="text-stone-900 block font-semibold">Listo</strong>
                  VITALIA aparecerá con su icono oficial en tu pantalla de inicio como una app nativa.
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#1E3A2F] py-2.5 text-xs font-semibold text-white hover:bg-[#2D5A43] transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
};
