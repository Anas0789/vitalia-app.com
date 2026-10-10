import React from 'react';
import { LEGAL_CONFIG, SUPPORT_EMAIL, isLegalOwnerConfigured } from '../config/appConfig';
import { User, ShieldCheck, Mail, MapPin, AlertCircle, Building2 } from 'lucide-react';

interface LegalConfigDisplayProps {
  /**
   * Title displayed at the top of the box. Defaults to 'Datos Identificativos del Prestador'
   */
  title?: string;
  /**
   * If true, displays compact card formatting
   */
  compact?: boolean;
  /**
   * Optional CSS classes
   */
  className?: string;
}

export const LegalConfigDisplay: React.FC<LegalConfigDisplayProps> = ({
  title = 'Datos Identificativos del Prestador y Responsable Legal',
  compact = false,
  className = '',
}) => {
  return (
    <div className={`p-4 sm:p-5 bg-[#FAF9F7] rounded-2xl border border-stone-200/80 space-y-3.5 ${className}`}>
      {title && (
        <div className="flex items-center justify-between pb-2 border-b border-stone-200/60">
          <span className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 font-sans">
            <ShieldCheck className="w-4 h-4 text-[#2D5A43]" />
            {title}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isLegalOwnerConfigured 
              ? 'bg-emerald-100 text-emerald-800' 
              : 'bg-amber-100 text-amber-800'
          }`}>
            {isLegalOwnerConfigured ? 'Datos completados' : 'Campos pendientes'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-800">
        {/* Nombre Comercial */}
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide block">
            Nombre Comercial:
          </span>
          <span className="font-bold text-stone-900 font-sans text-sm">
            {LEGAL_CONFIG.appName}
          </span>
        </div>

        {/* Naturaleza Jurídica */}
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide block">
            Naturaleza Jurídica:
          </span>
          <span className="font-semibold text-stone-800 font-sans">
            {LEGAL_CONFIG.legalEntityType} (persona física)
          </span>
        </div>

        {/* Titular Legal / Persona Física */}
        <div className="space-y-0.5 sm:col-span-2">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-stone-400" />
            Titular Legal (Persona Física):
          </span>
          {LEGAL_CONFIG.ownerFullName ? (
            <span className="font-bold text-stone-900 font-sans text-sm">
              {LEGAL_CONFIG.ownerFullName}
            </span>
          ) : (
            <span className="inline-block bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-medium">
              [Pendiente de completar: Nombre y apellidos legales del titular (persona física)]
            </span>
          )}
        </div>

        {/* NIF / DNI */}
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide block">
            NIF (DNI español con letra):
          </span>
          {LEGAL_CONFIG.nifDni ? (
            <span className="font-mono font-bold text-stone-900 text-sm">
              {LEGAL_CONFIG.nifDni}
            </span>
          ) : (
            <span className="inline-block bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-medium">
              [Pendiente de completar: NIF del titular (DNI con letra)]
            </span>
          )}
        </div>

        {/* Contacto Oficial */}
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-stone-400" />
            Correo Oficial de Soporte y Privacidad:
          </span>
          <a 
            href={`mailto:${SUPPORT_EMAIL}`} 
            className="text-[#2D5A43] hover:text-[#1E3A2F] font-bold underline font-sans text-xs break-all"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>

        {/* Domicilio Postal */}
        <div className="space-y-0.5 sm:col-span-2">
          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wide flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-stone-400" />
            Domicilio Postal del Prestador:
          </span>
          {LEGAL_CONFIG.fullPostalAddress ? (
            <span className="font-sans text-stone-800 text-xs block">
              {LEGAL_CONFIG.fullPostalAddress}
            </span>
          ) : (
            <span className="inline-block bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] font-medium">
              [Pendiente de completar: Dirección postal completa]
            </span>
          )}
          <span className="text-[11px] text-stone-500 block">
            Localidad de operación: {LEGAL_CONFIG.locality}, {LEGAL_CONFIG.province}, {LEGAL_CONFIG.region}, {LEGAL_CONFIG.country}
          </span>
        </div>
      </div>
    </div>
  );
};
