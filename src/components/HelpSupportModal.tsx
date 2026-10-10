import React from 'react';
import { SUPPORT_EMAIL, APP_NAME } from '../config/appConfig';
import { 
  X, 
  HelpCircle, 
  Mail, 
  Send, 
  MessageSquare, 
  ShieldCheck, 
  Package, 
  CreditCard,
  ChevronDown
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpSupportModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const faqs = [
    {
      q: '¿Cómo canjeo mis Puntos VITALIA por premios físicos?',
      a: 'Entra en la sección de "Recompensas" en el menú superior o desde tu Perfil. Cuando alcances los puntos requeridos para una prenda o accesorio, pulsa sobre la tarjeta y completa tus datos de envío.',
    },
    {
      q: '¿Un día de descanso rompe mi racha?',
      a: 'No. En VITALIA entendemos que el descanso es parte fundamental del progreso muscular. Los días de recuperación planificados cuentan positivamente para tu hábito y nunca se penaliza el descanso.',
    },
    {
      q: '¿Cómo cancelo o modifico mi suscripción VITALIA PRO?',
      a: 'Puedes gestionar tu suscripción en cualquier momento desde tu Perfil > Suscripción > Gestionar Suscripción. No hay permanencia y mantendrás el acceso hasta el fin del periodo pagado.',
    },
    {
      q: '¿Cuánto tardan en llegar las recompensas físicas?',
      a: 'Una vez confirmas el canje, el pedido entra en fase de preparación técnica. Los envíos nacionales suelen entregarse en un plazo estimado de 3 a 7 días hábiles según la zona.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="w-full sm:max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#2D5A43]" />
              <span>Ayuda y Contacto</span>
            </h3>
            <p className="text-xs text-stone-500">
              Estamos aquí para ayudarte con tu entrenamiento, cuenta y pedidos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm text-stone-700">
          
          {/* Main Direct Contact Card */}
          <div className="bg-gradient-to-br from-[#1E3A2F] to-[#2D5A43] text-white p-5 rounded-3xl shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-300" />
              <h4 className="text-base font-bold font-heading text-white">
                ¿Necesitas ayuda directa?
              </h4>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">
              Contacta con nuestro equipo de soporte humano para resolver cualquier duda sobre tu suscripción, entrenamientos o envíos de merchandising.
            </p>
            
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Mail className="w-4 h-4 text-emerald-300" />
                <span className="text-white select-all">{SUPPORT_EMAIL}</span>
              </div>
            </div>

            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=Consulta%20de%20Soporte%20Vitalia`}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-stone-100 text-[#1E3A2F] font-black font-heading text-xs uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 block text-center"
            >
              <Send className="w-4 h-4" />
              <span>CONTACTAR CON SOPORTE</span>
            </a>
          </div>

          {/* Quick FAQ Accordion */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
              Preguntas Frecuentes
            </h4>

            <div className="space-y-2">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1.5"
                >
                  <strong className="text-xs font-bold text-stone-900 block">
                    {faq.q}
                  </strong>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span>{APP_NAME} Soporte Oficial</span>
          <button
            onClick={onClose}
            className="font-bold text-stone-800 hover:text-stone-900 cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
