import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { SUPPORT_EMAIL, APP_NAME, APP_TAGLINE } from '../config/appConfig';
import { ShieldCheck, FileText, HelpCircle, Mail, Sparkles } from 'lucide-react';

interface PublicFooterProps {
  className?: string;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ className = '' }) => {
  const { setActiveScreen, setIsHelpModalOpen } = useVitalia();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`w-full max-w-xl mx-auto px-4 sm:px-6 py-6 border-t border-stone-200/80 text-stone-500 text-xs ${className}`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Slogan */}
        <div className="text-center sm:text-left space-y-1">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 font-heading font-black text-stone-800 text-sm tracking-wide">
            <span className="w-4 h-4 rounded-md bg-[#1E3A2F] text-emerald-300 text-[10px] font-black flex items-center justify-center">
              V
            </span>
            <span>{APP_NAME}</span>
          </div>
          <p className="text-[11px] text-stone-400">
            {APP_TAGLINE}
          </p>
        </div>

        {/* Links to Public Pages */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-semibold text-stone-600">
          <button
            onClick={() => setActiveScreen('privacy')}
            className="hover:text-[#2D5A43] transition flex items-center gap-1 cursor-pointer"
            title="Ver Política de Privacidad"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
            <span>Privacidad (/privacy)</span>
          </button>

          <span className="text-stone-300">•</span>

          <button
            onClick={() => setActiveScreen('terms')}
            className="hover:text-[#2D5A43] transition flex items-center gap-1 cursor-pointer"
            title="Ver Términos de Servicio"
          >
            <FileText className="w-3.5 h-3.5 text-stone-400" />
            <span>Términos (/terms)</span>
          </button>

          <span className="text-stone-300">•</span>

          <button
            onClick={() => setIsHelpModalOpen(true)}
            className="hover:text-[#2D5A43] transition flex items-center gap-1 cursor-pointer"
            title="Contacto y Ayuda oficial"
          >
            <HelpCircle className="w-3.5 h-3.5 text-stone-400" />
            <span>Ayuda y Soporte</span>
          </button>
        </div>
      </div>

      {/* Support Email Direct & Copyright */}
      <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-stone-400 text-center sm:text-left">
        <div>
          © {currentYear} {APP_NAME}. Todos los derechos reservados.
        </div>
        <div className="flex items-center gap-1.5 font-medium">
          <Mail className="w-3 h-3 text-[#2D5A43]" />
          <span>Contacto de soporte:</span>
          <a 
            href={`mailto:${SUPPORT_EMAIL}`} 
            className="text-[#2D5A43] hover:underline font-semibold"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
};
