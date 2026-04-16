import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/lib/store";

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

  return (
    <Routes>
      <Route path="/" element={<HomePage profile={profile} selectedBot={store.selectedBot} />} />
        <Route
          path="/chat"
          element={
            <ChatPage
              profile={profile}
              selectedBot={store.selectedBot}
              sessions={store.chatSessions}
              moodLog={store.moodLog}
              createChat={store.createChat}
              addMessage={store.addMessage}
              editMessage={store.editMessage}
              deleteMessage={store.deleteMessage}
              deleteSession={store.deleteSession}
            />
          }
        />
      <Route path="/mood" element={<MoodPage moodLog={store.moodLog} onAddMood={store.addMood} />} />
      <Route path="/wellness" element={<WellnessPage />} />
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
