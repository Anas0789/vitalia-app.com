import { UserAccount, SubscriptionStatus, ProFeatureMetadata } from '../types';
import { 
  PRO_MONTHLY_PRICE, 
  PRO_ANNUAL_PRICE, 
  PRO_TRIAL_DAYS,
  PRO_ANNUAL_MONTHLY_EQUIVALENT,
  PRO_ANNUAL_SAVINGS_EUR 
} from '../config/appConfig';

export const SUBSCRIPTION_PRICING = {
  monthly: {
    priceEur: PRO_MONTHLY_PRICE,
    priceLabel: '9,99 €/mes',
    periodLabel: 'mensual',
    billingFrequency: 'Facturación mensual',
  },
  annual: {
    priceEur: PRO_ANNUAL_PRICE,
    priceLabel: '79,99 €/año',
    periodLabel: 'anual',
    equivalentMonthlyLabel: '6,67 €/mes',
    savingsLabel: `Ahorra ${PRO_ANNUAL_SAVINGS_EUR.toFixed(2).replace('.', ',')} € frente a 12 meses`,
    savingsBadge: 'AHORRA 39,89 €',
    bestValueBadge: 'MEJOR VALOR',
    billingFrequency: 'Facturación anual única',
  },
  trialDays: PRO_TRIAL_DAYS,
};

/**
 * Centralized authorization check for PRO capabilities
 * Guarantees that access is determined by validated account state.
 */
export function hasProAccess(account?: UserAccount | null): boolean {
  if (!account) return false;
  if (account.plan !== 'PRO') return false;

  const now = new Date().getTime();

  switch (account.subscriptionStatus) {
    case 'PRO_ACTIVE':
      return true;
    case 'TRIAL':
      if (account.trialEndsAt) {
        const trialEnd = new Date(account.trialEndsAt).getTime();
        return now < trialEnd;
      }
      return true;
    case 'PRO_CANCELLED':
      // The user cancelled auto-renewal, but retains access until expiration
      if (account.renewsAt) {
        const expiry = new Date(account.renewsAt).getTime();
        return now < expiry;
      }
      return false;
    case 'PRO_EXPIRED':
    case 'FREE':
    default:
      return false;
  }
}

export const PRO_FEATURES_CATALOG: Record<string, ProFeatureMetadata> = {
  ai_photo: {
    id: 'ai_photo',
    title: 'Análisis de comidas con foto',
    description: 'Analiza una fotografía de tu comida y recibe una estimación instantánea de alimentos, calorías y macronutrientes.',
    iconName: 'Camera',
  },
  ai_coach: {
    id: 'ai_coach',
    title: 'Entrenador y Asistente IA',
    description: 'Conversa sin límites con Vitalia AI Coach para resolver dudas de alimentación, cenas ligeras y recomendaciones deportivas.',
    iconName: 'Sparkles',
  },
  custom_plan_ai: {
    id: 'custom_plan_ai',
    title: 'Plan nutricional personalizado con IA',
    description: 'Genera y adapta menús completos diarios y rutinas de ejercicio ajustadas a tus preferencias específicas.',
    iconName: 'Calendar',
  },
  advanced_stats: {
    id: 'advanced_stats',
    title: 'Estadísticas avanzadas (Mes y Año)',
    description: 'Accede al historial a largo plazo, métricas de composición corporal y análisis predictivo de tendencias.',
    iconName: 'TrendingUp',
  },
  smart_notifications: {
    id: 'smart_notifications',
    title: 'Notificaciones y recordatorios inteligentes',
    description: 'Recordatorios adaptativos para hidratación, comidas principales y registro de pasos en momentos óptimos.',
    iconName: 'Bell',
  },
  custom_recipes: {
    id: 'custom_recipes',
    title: 'Recetario exclusivo y personalizado',
    description: 'Colección ilimitada de recetas fit con sustituciones de ingredientes según tus alergias o gustos.',
    iconName: 'BookOpen',
  },
};

/**
 * Platform Billing Bridge Interface
 * Prepared for native StoreKit (iOS) & Google Play Billing (Android)
 * as well as Stripe Checkout for Web.
 */
export interface PaymentGatewayAdapter {
  platform: 'web_stripe' | 'ios_storekit' | 'android_google_play' | 'demo';
  requestCheckout: (options: {
    planCycle: 'monthly' | 'annual';
    withTrial: boolean;
    userId: string;
  }) => Promise<{ success: boolean; subscription?: Partial<UserAccount>; error?: string }>;
  restorePurchases: (userId: string) => Promise<{ success: boolean; subscription?: Partial<UserAccount> }>;
}

export const DemoBillingGateway: PaymentGatewayAdapter = {
  platform: 'demo',
  async requestCheckout({ planCycle, withTrial, userId }) {
    // Simulated network latency
    await new Promise((r) => setTimeout(r, 800));

    const now = new Date();
    const startDate = now.toISOString();

    let renewsAt: string;
    let trialEndsAt: string | undefined;
    let status: SubscriptionStatus = 'PRO_ACTIVE';

    if (withTrial) {
      status = 'TRIAL';
      const trialDate = new Date();
      trialDate.setDate(trialDate.getDate() + 7);
      trialEndsAt = trialDate.toISOString();
      renewsAt = trialEndsAt;
    } else {
      const renewDate = new Date();
      if (planCycle === 'annual') {
        renewDate.setFullYear(renewDate.getFullYear() + 1);
      } else {
        renewDate.setMonth(renewDate.getMonth() + 1);
      }
      renewsAt = renewDate.toISOString();
    }

    return {
      success: true,
      subscription: {
        plan: 'PRO',
        subscriptionStatus: status,
        billingCycle: planCycle,
        startDate,
        renewsAt,
        trialEndsAt,
        isTrialActive: withTrial,
      },
    };
  },
  async restorePurchases(userId) {
    await new Promise((r) => setTimeout(r, 600));
    // Simulates validating receipt
    const mockRestoredDate = new Date();
    mockRestoredDate.setMonth(mockRestoredDate.getMonth() + 1);

    return {
      success: true,
      subscription: {
        plan: 'PRO',
        subscriptionStatus: 'PRO_ACTIVE',
        billingCycle: 'monthly',
        renewsAt: mockRestoredDate.toISOString(),
      },
    };
  },
};
