/**
 * Central Application Configuration for VITALIA
 * Single source of truth for pricing, support, legal ownership, and production domain settings.
 */

// Central Pricing Constants (Do not hardcode differently across components)
export const PRO_MONTHLY_PRICE = 9.99;
export const PRO_ANNUAL_PRICE = 79.99;
export const PRO_TRIAL_DAYS = 7;

// Monthly equivalent of annual plan: 79.99 / 12 = ~6.67 €/month
export const PRO_ANNUAL_MONTHLY_EQUIVALENT = Number((PRO_ANNUAL_PRICE / 12).toFixed(2)); // 6.67

// Annual savings vs 12 months of monthly plan: (9.99 * 12) - 79.99 = 119.88 - 79.99 = 39.89 €
export const PRO_ANNUAL_SAVINGS_EUR = Number(((PRO_MONTHLY_PRICE * 12) - PRO_ANNUAL_PRICE).toFixed(2)); // 39.89

// Official Support & Legal Contact (Configurable via env, fallback to official email)
export const SUPPORT_EMAIL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPPORT_EMAIL) 
  ? import.meta.env.VITE_SUPPORT_EMAIL 
  : 'vitaliasoporte67@gmail.com';

// Legal Owner / Persona Física Details
// Note: As requested, personal/fiscal data (Name, NIF, full address) are kept pending until the owner provides them.
export const LEGAL_CONFIG = {
  appName: 'VITALIA',
  appTagline: 'Tu entrenamiento. Tu alimentación. Tu progreso.',
  // Legal structure: Managed directly as an individual (persona física), not a commercial company
  legalEntityType: 'Persona física',
  
  // Fields to be completed by the owner:
  // Can be provided via environment variables (VITE_LEGAL_OWNER_NAME, VITE_LEGAL_OWNER_NIF, VITE_LEGAL_OWNER_ADDRESS)
  // or filled in this file directly.
  ownerFullName: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_LEGAL_OWNER_NAME) 
    ? import.meta.env.VITE_LEGAL_OWNER_NAME 
    : '', // PENDIENTE: Nombre y apellidos legales del titular (persona física)

  nifDni: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_LEGAL_OWNER_NIF) 
    ? import.meta.env.VITE_LEGAL_OWNER_NIF 
    : '', // PENDIENTE: NIF (número de DNI con su letra correspondiente)

  fullPostalAddress: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_LEGAL_OWNER_ADDRESS) 
    ? import.meta.env.VITE_LEGAL_OWNER_ADDRESS 
    : '', // PENDIENTE: Dirección postal completa (Calle/Avenida, Número, Piso/Puerta, Código Postal)

  // Verified known operational location
  locality: 'Elgoibar',
  province: 'Gipuzkoa',
  region: 'País Vasco',
  country: 'España',
  
  contactEmail: SUPPORT_EMAIL,
  privacyContactEmail: SUPPORT_EMAIL,
};

// Helper to determine if owner details are fully filled
export const isLegalOwnerConfigured = Boolean(
  LEGAL_CONFIG.ownerFullName && 
  LEGAL_CONFIG.nifDni && 
  LEGAL_CONFIG.fullPostalAddress
);

// Production URLs (configurable via environment, no permanent dependency on temp domains)
export const APP_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_URL) 
  ? import.meta.env.VITE_APP_URL 
  : '';

export const PRODUCTION_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PRODUCTION_URL) 
  ? import.meta.env.VITE_PRODUCTION_URL 
  : '';

export const APP_NAME = 'VITALIA';
export const APP_TAGLINE = 'Tu entrenamiento. Tu alimentación. Tu progreso.';
