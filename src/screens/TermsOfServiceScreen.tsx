import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  SUPPORT_EMAIL, 
  APP_NAME, 
  PRO_MONTHLY_PRICE, 
  PRO_ANNUAL_PRICE, 
  PRO_ANNUAL_MONTHLY_EQUIVALENT,
  PRO_ANNUAL_SAVINGS_EUR,
  PRO_TRIAL_DAYS,
  LEGAL_CONFIG,
  isLegalOwnerConfigured
} from '../config/appConfig';
import { LegalConfigDisplay } from '../components/LegalConfigDisplay';
import { 
  ArrowLeft, 
  FileText, 
  Mail, 
  ShieldAlert, 
  Award, 
  CreditCard, 
  AlertCircle, 
  Clock, 
  Sparkles,
  HelpCircle,
  MapPin,
  User,
  Info
} from 'lucide-react';

export const TermsOfServiceScreen: React.FC = () => {
  const { setActiveScreen, isOnboardingCompleted, setIsHelpModalOpen } = useVitalia();

  return (
    <div className="space-y-6 pb-20 max-w-2xl mx-auto animate-in fade-in">
      
      {/* 1. Public Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/90 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (isOnboardingCompleted) {
                setActiveScreen('perfil');
              } else {
                setActiveScreen('hoy');
              }
            }}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isOnboardingCompleted ? 'Volver a Ajustes' : 'Ir a la App'}</span>
          </button>

          <span className="text-xs text-stone-400 hidden sm:inline">|</span>

          <span className="text-xs font-bold text-stone-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#00E599]" />
            <span>Página Pública Legal</span>
          </span>
        </div>

        {/* Tab switch between Privacy & Terms */}
        <div className="flex items-center gap-1 bg-[#F5F8F6] p-1 rounded-xl border border-stone-200/60 self-center sm:self-auto">
          <button
            onClick={() => setActiveScreen('privacy')}
            className="py-1 px-3 rounded-lg text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-200/50 transition cursor-pointer"
          >
            Privacidad (/privacy)
          </button>
          <button
            className="py-1 px-3 rounded-lg text-xs font-bold bg-[#1E3A2F] text-white shadow-2xs cursor-default"
          >
            Términos (/terms)
          </button>
        </div>
      </div>

      {/* 2. Header */}
      <div className="space-y-2 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#2D5A43] text-xs font-bold">
          <FileText className="w-4 h-4" />
          <span>CONDICIONES GENERALES DE CONTRATACIÓN Y USO</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-heading text-stone-900 tracking-tight">
          Términos de Servicio de {APP_NAME}
        </h1>
        <p className="text-xs text-stone-500 flex items-center justify-center sm:justify-start gap-2">
          <Clock className="w-3.5 h-3.5" />
          <span>Última revisión: Octubre 2026 • Acceso público y abierto sin inicio de sesión</span>
        </p>
      </div>

      {/* 3. Banner de estado de personalización */}
      {!isLegalOwnerConfigured && (
        <div className="p-4 bg-amber-50/90 rounded-2xl border border-amber-200/80 text-amber-950 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>CAMPOS DE IDENTIFICACIÓN PENDIENTES DE COMPLETAR POR EL TITULAR</span>
          </div>
          <p className="leading-relaxed">
            Las presentes condiciones están adaptadas para {APP_NAME} gestionada por su titular persona física desde Elgoibar, Gipuzkoa. Los campos marcados como <strong className="text-amber-900 bg-amber-200/60 px-1 py-0.5 rounded font-mono">[Pendiente de completar: ...]</strong> se configuran en <code className="bg-white/80 px-1 py-0.5 rounded border border-amber-300 font-mono">src/config/appConfig.ts</code> o mediante variables de entorno para que introduzcas tu nombre legal, NIF y dirección completa antes de solicitar la revisión de Creem y publicar comercialmente.
          </p>
        </div>
      )}

      {/* 4. Main Legal Content */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-7 text-xs sm:text-sm text-stone-700 leading-relaxed">
        
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>1. Partes Identificativas y Aceptación de las Condiciones</span>
          </h2>
          <p>
            El presente contrato regula la relación entre el usuario (en adelante, el <strong>"Usuario"</strong> o <strong>"Atleta"</strong>) y el titular prestador de la plataforma <strong>{APP_NAME}</strong>:
          </p>

          {/* Componente centralizado de datos identificativos */}
          <LegalConfigDisplay title="Identificación del Prestador del Servicio" />

          <p>
            Al registrarte, navegar o hacer uso de las funcionalidades de {APP_NAME}, declaras ser mayor de 16 años (o contar con la autorización legal correspondiente de tus tutores legales) y aceptas someterte expresamente a las presentes Condiciones Generales.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>2. Naturaleza del Servicio y Exención de Asesoramiento Médico</span>
          </h2>
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-950 font-medium space-y-1.5">
            <strong className="block text-amber-900 font-bold uppercase tracking-wide">
              ⚠️ AVISO DE SALUD Y RESPONSABILIDAD DEPORTIVA:
            </strong>
            <p>
              {APP_NAME} es una herramienta digital de autogestión deportiva, cálculo orientativo de ingestas calóricas, registro de hábitos saludables y motivación física mediante entrenadores virtuales. <strong>En ningún caso {APP_NAME} constituye un dispositivo médico ni sus algoritmos sustituyen el criterio, diagnóstico o tratamiento de un médico o profesional sanitario colegiado.</strong>
            </p>
            <p>
              Cualquier recomendación o rutina deportiva debe adaptarse al estado físico de cada individuo. Si experimentas dolor agudo, mareos, molestias articulares o afecciones previas, debes suspender la actividad de inmediato y consultar a tu médico.
            </p>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <CreditCard className="w-4 h-4 text-[#2D5A43]" />
            <span>3. Planes de Uso (Gratuito y VITALIA PRO), Precios y Facturación</span>
          </h2>
          <p>
            {APP_NAME} ofrece un plan Gratuito con funciones esenciales y una suscripción premium de pago denominada <strong>VITALIA PRO</strong>:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-stone-600">
            <li>
              <strong>Plan Gratuito:</strong> Acceso a seguimiento básico de sesiones, calculadora de ingestas y registro diario.
            </li>
            <li>
              <strong>VITALIA PRO Mensual:</strong> Tarifa de <strong>{PRO_MONTHLY_PRICE.toFixed(2).replace('.', ',')} € / mes</strong> (IVA incluido). Cobro recurrente cada 30 días naturales.
            </li>
            <li>
              <strong>VITALIA PRO Anual:</strong> Tarifa de <strong>{PRO_ANNUAL_PRICE.toFixed(2).replace('.', ',')} € / año</strong> (IVA incluido), equivalente a ~{PRO_ANNUAL_MONTHLY_EQUIVALENT.toFixed(2).replace('.', ',')} €/mes con un ahorro frente a 12 meses de {PRO_ANNUAL_SAVINGS_EUR.toFixed(2).replace('.', ',')} €. Cobro recurrente único anual.
            </li>
            <li>
              <strong>Periodo de Prueba Gratuita ({PRO_TRIAL_DAYS} días):</strong> Cuando esté activada la promoción de bienvenida, el usuario podrá disfrutar de {PRO_TRIAL_DAYS} días de prueba sin cargo inicial. Para no incurrir en cobros, el usuario debe cancelar antes de que finalicen los {PRO_TRIAL_DAYS} días de prueba desde su perfil.
            </li>
            <li>
              <strong>Renovación Automática:</strong> Salvo cancelación previa por parte del usuario, las suscripciones se renuevan automáticamente al expirar cada ciclo de facturación.
            </li>
            <li>
              <strong>Cancelación Sin Permanencia:</strong> Puedes cancelar la renovación automática en cualquier momento y con efecto inmediato desde <em>Perfil &gt; Gestionar Suscripción</em>. Mantendrás todos los beneficios PRO hasta que venza el periodo previamente abonado.
            </li>
            <li>
              <strong>Impuestos y Precios Claros:</strong> Todos los precios se muestran en euros (€) e incluyen los impuestos aplicables (IVA en España y la Unión Europea).
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>4. Derecho Legal de Desistimiento y Política de Reembolsos</span>
          </h2>
          <p>
            De conformidad con el Real Decreto Legislativo 1/2007 (Ley General para la Defensa de los Consumidores y Usuarios) y la Directiva Europea 2011/83/UE:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-stone-600">
            <li>
              <strong>Plazo legal de desistimiento:</strong> El consumidor dispone de un plazo de 14 días naturales desde la contratación para ejercer su derecho de desistimiento sin necesidad de justificación, solicitándolo a <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#2D5A43] underline font-bold">{SUPPORT_EMAIL}</a>.
            </li>
            <li>
              <strong>Suministro de contenido digital:</strong> Al solicitar el acceso inmediato a los contenidos y funcionalidades digitales durante el periodo de desistimiento y comenzar su ejecución, el consumidor reconoce que puede perder el derecho de desistimiento una vez el servicio digital haya sido completamente ejecutado con su consentimiento expreso previo, según lo previsto en el artículo 103.m del texto refundido de la Ley de Consumidores.
            </li>
            <li>
              <strong>Procesamiento de reembolsos:</strong> Cuando corresponda un reembolso legítimo (por ejemplo, cobros duplicados o ejercicio de desistimiento aplicable), se tramitará utilizando el mismo medio de pago empleado por el usuario en la transacción inicial en un plazo máximo de 14 días naturales.
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <Award className="w-4 h-4 text-amber-600" />
            <span>5. Puntos VITALIA y Canje de Recompensas Físicas</span>
          </h2>
          <p>
            El sistema de niveles, rachas y Puntos VITALIA premia la adherencia deportiva del atleta:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-stone-600 text-xs">
            <li>Los Puntos VITALIA son un incentivo de fidelización sin valor de cotización económica ni canje por dinero de curso legal.</li>
            <li>Los artículos físicos del catálogo de recompensas están sujetos a disponibilidad técnica de existencias y cobertura logística de envío.</li>
            <li>{APP_NAME} se reserva el derecho de anular canjes obtenidos mediante manipulación indebida de métricas, automatizaciones no autorizadas o fraude técnico.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>6. Propiedad Intelectual e Industrial</span>
          </h2>
          <p>
            El nombre comercial {APP_NAME}, el software, interfaces, código fuente, animaciones, visualizadores biomecánicos y los personajes y voces de los entrenadores virtuales (Coach Alex y Coach Elena) son propiedad del titular de la plataforma o de sus licenciantes legítimos. Queda prohibida su reproducción o distribución con fines lucrativos ajenos sin autorización escrita previa.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>7. Ley aplicable y fuero jurisdiccional</span>
          </h2>
          <p>
            Las presentes Condiciones se regirán e interpretarán de conformidad con la legislación española que resulte aplicable, sin perjuicio de las normas imperativas de protección de consumidores y usuarios que correspondan.
          </p>
          <p>
            Para la resolución de cualquier controversia, las partes se someterán a los juzgados y tribunales que resulten competentes conforme a la legislación aplicable, respetando en todo caso los derechos y fueros imperativos que correspondan a los consumidores y usuarios.
          </p>
        </section>

        {/* Section 8 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>8. Ayuda, Reclamaciones y Contacto Oficial</span>
          </h2>
          <p>
            Para dudas sobre contratación, facturación, ejercicio de derechos o incidencias técnicas, ponemos a tu disposición nuestro canal de atención directa:
          </p>
          <div className="p-4 bg-stone-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                  Correo oficial de soporte
                </span>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm font-bold text-white hover:text-emerald-300 transition select-all">
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>

            <button
              onClick={() => setIsHelpModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white text-stone-900 text-xs font-bold hover:bg-stone-100 transition cursor-pointer w-full sm:w-auto"
            >
              Abrir Centro de Ayuda
            </button>
          </div>
        </section>

      </div>

      {/* 5. Bottom Navigation Shortcut */}
      <div className="text-center pt-2">
        <button
          onClick={() => {
            if (isOnboardingCompleted) {
              setActiveScreen('perfil');
            } else {
              setActiveScreen('hoy');
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-stone-900 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de {APP_NAME}</span>
        </button>
      </div>

    </div>
  );
};
