import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/lib/store";
import { useChatDb } from "@/hooks/use-chat-db";
import { useWellnessDb } from "@/hooks/use-wellness-db";

import WelcomePage from "@/pages/WelcomePage";
import OnboardingPage from "@/pages/OnboardingPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import BotSelectPage from "@/pages/BotSelectPage";
import HomePage from "@/pages/HomePage";
import ChatPage from "@/pages/ChatPage";
import MoodPage from "@/pages/MoodPage";
import WellnessPage from "@/pages/WellnessPage";
import SettingsPage from "@/pages/SettingsPage";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient();

const AppInner = () => {
  const auth = useAuth();
  const store = useAppStore();
  const chatDb = useChatDb(auth.user?.id);
  const wellnessDb = useWellnessDb(auth.user?.id);

  // Loading state
  if (auth.loading) {
    return (
      <div className="min-h-screen gradient-page flex items-center justify-center">
        <div className="text-center animate-pulse-soft">
          <p className="text-4xl mb-3">💜</p>
          <p className="font-display text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!auth.user) {
    return (
      <Routes>
        <Route
          path="/reset-password"
          element={<ResetPasswordPage onUpdatePassword={auth.updatePassword} />}
        />
        <Route
          path="*"
          element={
            <WelcomePage
              onSignIn={auth.signIn}
              onSignUp={auth.signUp}
              onResetPassword={auth.resetPassword}
            />
          }
        />
      </Routes>
    );
  }

  // Logged in but not onboarded
  if (!auth.onboarded) {
    return (
      <Routes>
        <Route
          path="/onboarding"
          element={
            <OnboardingPage
              onComplete={async (p) => {
                await auth.saveProfile(p);
              }}
            />
          }
        />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  // Use auth profile
  const profile = auth.profile!;

  // No bot selected
  if (!store.selectedBot) {
    return (
      <Routes>
        <Route path="/bot-select" element={<BotSelectPage onSelect={store.setSelectedBot} currentBot={null} />} />
        <Route path="*" element={<Navigate to="/bot-select" replace />} />
      </Routes>
    );
  }

  // Log mood activity for neuropoints
  const handleAddMood = (mood: any, note?: string) => {
    store.addMood(mood, note);
    wellnessDb.logActivity("mood_log", 5);
  };

  return (
    <Routes>
      <Route path="/" element={<HomePage profile={profile} selectedBot={store.selectedBot} />} />
        <Route
          path="/chat"
          element={
            <ChatPage
              profile={profile}
              selectedBot={store.selectedBot}
              sessions={chatDb.sessions}
              moodLog={store.moodLog}
              createChat={chatDb.createChat}
              addMessage={chatDb.addMessage}
              editMessage={chatDb.editMessage}
              deleteMessage={chatDb.deleteMessage}
              deleteSession={chatDb.deleteSession}
            />
          }
        />
      <Route path="/mood" element={<MoodPage moodLog={store.moodLog} onAddMood={handleAddMood} />} />
      <Route
        path="/wellness"
        element={
          <WellnessPage
            completedGoals={wellnessDb.completedGoals}
            toggleGoal={wellnessDb.toggleGoal}
            streak={wellnessDb.streak}
            activityDays={wellnessDb.activityDays}
            logActivity={wellnessDb.logActivity}
          />
        }
      />
      <Route
        path="/settings"
        element={
          <SettingsPage
            profile={profile}
            saveProfile={async (p) => { await auth.saveProfile(p); }}
            logout={auth.logout}
            deleteAccount={auth.deleteAccount}
          />
        }
      />
      <Route path="/bot-select" element={<BotSelectPage onSelect={store.setSelectedBot} currentBot={store.selectedBot} />} />
      <Route path="/reset-password" element={<ResetPasswordPage onUpdatePassword={auth.updatePassword} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
