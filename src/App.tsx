import React from 'react';
import { VitaliaProvider, useVitalia } from './context/VitaliaContext';
import { TopHeader } from './components/TopHeader';
import { BottomNavigation } from './components/BottomNavigation';
import { HomeScreen } from './screens/HomeScreen';
import { MealsScreen } from './screens/MealsScreen';
import { ExerciseScreen } from './screens/ExerciseScreen';
import { PlanScreen } from './screens/PlanScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { StatsScreen } from './screens/StatsScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { TuEntrenadorScreen } from './screens/TuEntrenadorScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { AddFoodModal } from './components/AddFoodModal';
import { AddExerciseModal } from './components/AddExerciseModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { EditProfileModal } from './components/EditProfileModal';
import { PaywallModal } from './components/PaywallModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { ProWelcomeModal } from './components/ProWelcomeModal';
import { ManageSubscriptionModal } from './components/ManageSubscriptionModal';
import { NotificationToast } from './components/NotificationToast';
import { RewardsScreen } from './screens/RewardsScreen';
import { PrivacyPolicyScreen } from './screens/PrivacyPolicyScreen';
import { TermsOfServiceScreen } from './screens/TermsOfServiceScreen';
import { AvatarCustomizerModal } from './components/AvatarCustomizerModal';
import { HelpSupportModal } from './components/HelpSupportModal';
import { PublicFooter } from './components/PublicFooter';

const MainContent: React.FC = () => {
  const { 
    activeScreen, 
    isOnboardingCompleted,
    isAvatarCustomizerOpen,
    setIsAvatarCustomizerOpen,
    isHelpModalOpen,
    setIsHelpModalOpen
  } = useVitalia();

  const isPublicLegalPage = 
    activeScreen === 'privacy' || 
    activeScreen === 'privacidad' || 
    activeScreen === 'terms' || 
    activeScreen === 'terminos';

  // Public legal pages (/privacy, /terms) are accessible directly by URL without login or onboarding
  if (isPublicLegalPage) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between selection:bg-[#2D5A43] selection:text-white">
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-6">
          {(activeScreen === 'privacy' || activeScreen === 'privacidad') && <PrivacyPolicyScreen />}
          {(activeScreen === 'terms' || activeScreen === 'terminos') && <TermsOfServiceScreen />}
        </main>

        {/* Visible Public Footer with Legal & Support links */}
        <PublicFooter className="bg-white/60 backdrop-blur-xs" />

        {/* Support Modal */}
        <HelpSupportModal 
          isOpen={isHelpModalOpen} 
          onClose={() => setIsHelpModalOpen(false)} 
        />
      </div>
    );
  }

  // If new user has not completed onboarding, show onboarding flow immediately
  if (!isOnboardingCompleted) {
    return <OnboardingScreen />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between selection:bg-[#2D5A43] selection:text-white">
      {/* Top Bar */}
      <TopHeader />

      {/* Main Screen Viewport Container */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 pt-5 pb-24 sm:pb-28">
        {activeScreen === 'hoy' && <HomeScreen />}
        {activeScreen === 'comida' && <MealsScreen />}
        {activeScreen === 'ejercicio' && <ExerciseScreen />}
        {activeScreen === 'plan' && <PlanScreen />}
        {activeScreen === 'perfil' && <ProfileScreen />}
        {activeScreen === 'estadisticas' && <StatsScreen />}
        {activeScreen === 'recetas' && <RecipesScreen />}
        {activeScreen === 'recompensas' && <RewardsScreen />}
        {(activeScreen === 'entrenador' || activeScreen === 'tu_entrenador' || activeScreen === 'biblioteca') && <TuEntrenadorScreen />}

        {/* Visible Footer with Links to /privacy, /terms and Support in app */}
        <PublicFooter className="mt-10" />
      </main>

      {/* Bottom 5-section bar */}
      <BottomNavigation />

      {/* Global Interactive Modals & Drawers */}
      <AddFoodModal />
      <AddExerciseModal />
      <AIAssistantDrawer />
      <EditProfileModal />

      {/* Avatar & Support Modals */}
      <AvatarCustomizerModal 
        isOpen={isAvatarCustomizerOpen} 
        onClose={() => setIsAvatarCustomizerOpen(false)} 
      />
      <HelpSupportModal 
        isOpen={isHelpModalOpen} 
        onClose={() => setIsHelpModalOpen(false)} 
      />

      {/* Freemium & Monetization Modals */}
      <PaywallModal />
      <SubscriptionModal />
      <ProWelcomeModal />
      <ManageSubscriptionModal />

      {/* Local Notification In-App Toast */}
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <VitaliaProvider>
      <MainContent />
    </VitaliaProvider>
  );
}
