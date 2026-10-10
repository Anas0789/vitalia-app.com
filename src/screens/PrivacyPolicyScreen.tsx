import React from 'react';
import { useVitalia } from '../context/VitaliaContext';
import { 
  SUPPORT_EMAIL, 
  APP_NAME, 
  LEGAL_CONFIG,
  isLegalOwnerConfigured 
} from '../config/appConfig';
import { LegalConfigDisplay } from '../components/LegalConfigDisplay';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Mail, 
  Lock, 
  UserCheck, 
  Trash2, 
  AlertCircle, 
  FileText, 
  ExternalLink,
  ChevronRight,
  HelpCircle,
  Clock,
  Sparkles,
  HeartPulse,
  Brain,
  Database,
  Server
} from 'lucide-react';

export const PrivacyPolicyScreen: React.FC = () => {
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
            className="py-1 px-3 rounded-lg text-xs font-bold bg-[#1E3A2F] text-white shadow-2xs cursor-default"
          >
            Privacidad (/privacy)
          </button>
          <button
            onClick={() => setActiveScreen('terms')}
            className="py-1 px-3 rounded-lg text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-200/50 transition cursor-pointer"
          >
            Términos (/terms)
          </button>
        </div>
      </div>

      {/* 2. Header */}
      <div className="space-y-2 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#2D5A43] text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS (RGPD / LOPDGDD)</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-heading text-stone-900 tracking-tight">
          Política de Privacidad de {APP_NAME}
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
            Este documento describe con rigor técnico el tratamiento de datos de la plataforma {APP_NAME}. Los campos marcados como <strong className="text-amber-900 bg-amber-200/60 px-1 py-0.5 rounded font-mono">[Pendiente de completar: ...]</strong> se configuran en <code className="bg-white/80 px-1 py-0.5 rounded border border-amber-300 font-mono">src/config/appConfig.ts</code> o variables de entorno para que introduzcas tu nombre legal, NIF y dirección completa antes de solicitar la revisión de Creem y publicar comercialmente.
          </p>
        </div>
      )}

      {/* 4. Main Legal Body */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-7 text-xs sm:text-sm text-stone-700 leading-relaxed">
        
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>1. Responsable del Tratamiento de los Datos</span>
          </h2>
          <p>
            De conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), se informa de los datos identificativos del Responsable del Tratamiento de la plataforma <strong>{APP_NAME}</strong>:
          </p>

          {/* Componente centralizado de datos identificativos */}
          <LegalConfigDisplay title="Identificación del Responsable del Tratamiento" />
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>2. Qué Datos Tratamos y Tratamiento Especial de Salud, Nutrición y Actividad Física</span>
          </h2>
          <p>
            En <strong>{APP_NAME}</strong> aplicamos el principio de minimización de datos: únicamente tratamos los datos necesarios para proporcionar la experiencia deportiva y de bienestar solicitada por el usuario:
          </p>

          <div className="space-y-3 pt-1">
            <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
              <strong className="text-stone-900 block text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-emerald-600" />
                A. Datos Biométricos, de Peso y Rendimiento Físico
              </strong>
              <p className="text-xs text-stone-600 leading-relaxed">
                Edad, sexo/género biológico orientado a cálculo metabólico, altura, peso corporal actual y peso objetivo, nivel de experiencia deportiva (Principiante, Intermedio, Avanzado), días disponibles de entrenamiento y grupo muscular a trabajar. Estos datos se utilizan exclusivamente de forma orientativa para calcular el gasto calórico basal (fórmula Mifflin-St Jeor) y adaptar las intensidades y descansos de los ejercicios.
              </p>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
              <strong className="text-stone-900 block text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                B. Datos de Nutrición, Ingestas y Fotografías
              </strong>
              <p className="text-xs text-stone-600 leading-relaxed">
                Alimentos registrados, consumo de agua (ml), distribución estimada de macronutrientes (proteínas, carbohidratos, grasas) y descripciones o fotografías de platos que el usuario cargue voluntariamente para estimar calorías. Las imágenes se procesan técnicamente para estimar macronutrientes y no se emplean para identificación biométrica ni se ceden a terceros para fines comerciales.
              </p>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
              <strong className="text-stone-900 block text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-purple-600" />
                C. Interacciones con Inteligencia Artificial y Entrenadores Virtuales
              </strong>
              <p className="text-xs text-stone-600 leading-relaxed">
                Mensajes de texto y transcripciones de voz transmitidos durante la sesión de entrenamiento para resolver dudas técnicas, modular ánimos o registrar series. El procesamiento del habla (Web Speech API) se ejecuta en el navegador/dispositivo del usuario, y las respuestas del entrenador se generan a través de los servicios del servidor. Ningún audio ni dato personal sensible es vendido a terceros.
              </p>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
              <strong className="text-stone-900 block text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" />
                D. Datos de Cuenta, Facturación y Envíos Físicos
              </strong>
              <p className="text-xs text-stone-600 leading-relaxed">
                Nombre de usuario, correo electrónico, estado de la suscripción (Gratuito o PRO). <em>{APP_NAME} no almacena números completos de tarjetas bancarias;</em> la pasarela de pagos gestiona los cobros de forma cifrada bajo estándares bancarios internacionales. En caso de canjear recompensas físicas con Puntos Vitalia, se solicitan voluntariamente nombre completo, teléfono y dirección postal únicamente para el despacho del paquete.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>3. Finalidades y Bases Jurídicas del Tratamiento</span>
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-stone-600 text-xs">
            <li>
              <strong>Ejecución del contrato / Servicio (Art. 6.1.b RGPD):</strong> Prestar el servicio de seguimiento de entrenamiento, cálculo de nutrición, activación de la suscripción PRO y entrega de recompensas físicas.
            </li>
            <li>
              <strong>Consentimiento explícito (Art. 6.1.a y Art. 9.2.a RGPD):</strong> Tratamiento de datos orientativos relativos al peso y hábitos de ejercicio facilitados voluntariamente por el usuario para obtener recomendaciones personalizadas.
            </li>
            <li>
              <strong>Cumplimiento de obligaciones legales (Art. 6.1.c RGPD):</strong> Conservación de facturas, registros contables y justificaciones fiscales exigidas por la legislación tributaria española.
            </li>
            <li>
              <strong>Interés legítimo (Art. 6.1.f RGPD):</strong> Prevenir el fraude en el canje de puntos de fidelización y asegurar la estabilidad técnica y seguridad de la aplicación.
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <Server className="w-4 h-4 text-[#2D5A43]" />
            <span>4. Destinatarios y Proveedores de Servicios Tecnológicos</span>
          </h2>
          <p>
            {APP_NAME} no vende tus datos. Para el funcionamiento de la aplicación intervienen los siguientes prestadores técnicos necesarios:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-stone-600 text-xs">
            <li>
              <strong>Alojamiento y Servidores en la Nube:</strong> Google Cloud Platform (GCP) en centros de datos ubicados en la Unión Europea / Reino Unido, que proporcionan almacenamiento y cómputo seguro bajo cláusulas contractuales tipo y estándares de seguridad.
            </li>
            <li>
              <strong>Pasarela de Cobros y Suscripciones:</strong> Procesadores de pago autorizados (Creem / pasarelas bancarias asociadas) para la tramitación de cobros y renovaciones periódicas sin acceso por parte de VITALIA a tus datos bancarios íntegros.
            </li>
            <li>
              <strong>Servicios de Mensajería y Logística:</strong> Empresas de transporte postal colaboradoras en España para la entrega física exclusiva de recompensas canjeadas por el usuario.
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <Clock className="w-4 h-4 text-stone-500" />
            <span>5. Plazos de Conservación de los Datos</span>
          </h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Los datos se conservan mientras el usuario mantenga su cuenta activa en {APP_NAME}. Si solicitas la supresión de tu cuenta o restableces tu perfil, tus métricas de entrenamiento y nutrición son eliminadas o anonimizadas de forma definitiva, con la única excepción de aquellos comprobantes contables y fiscales que la ley española obliga a retener durante los periodos de prescripción fiscal aplicables (hasta 5 años según la Ley General Tributaria).
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>6. Tus Derechos como Usuario (RGPD / LOPDGDD)</span>
          </h2>
          <p className="text-xs text-stone-600">
            Tienes derecho a ejercer en cualquier momento tus derechos de:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
              <strong>• Acceso:</strong> Conocer qué datos tuyos tratamos.
            </div>
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
              <strong>• Rectificación:</strong> Modificar datos inexactos o incompletos.
            </div>
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
              <strong>• Supresión:</strong> Solicitar el borrado definitivo de tus datos.
            </div>
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
              <strong>• Limitación y Oposición:</strong> Restringir u oponerte al tratamiento.
            </div>
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 col-span-1 sm:col-span-2">
              <strong>• Portabilidad:</strong> Recibir tus datos en un formato estándar e interoperable.
            </div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-1 mt-2">
            <strong>¿Cómo ejercer tus derechos?</strong>
            <p>
              Envía un correo electrónico a <a href={`mailto:${SUPPORT_EMAIL}?subject=Ejercicio%20de%20Derechos%20RGPD`} className="font-bold underline text-[#2D5A43]">{SUPPORT_EMAIL}</a> indicando en el asunto "Ejercicio de Derechos RGPD" y detallando la solicitud. Asimismo, te informamos de tu derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD, <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="underline font-bold">www.aepd.es</a>) si estimas que el tratamiento no se ajusta a la normativa vigente.
            </p>
          </div>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold font-heading text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2">
            <span>7. Contacto Directo de Soporte y Privacidad</span>
          </h2>
          <div className="p-4 bg-stone-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                  Correo oficial de soporte y privacidad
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
