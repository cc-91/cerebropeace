import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/lib/store";

import WelcomePage from "@/pages/WelcomePage";
import OnboardingPage from "@/pages/OnboardingPage";
import BotSelectPage from "@/pages/BotSelectPage";
import HomePage from "@/pages/HomePage";
import ChatPage from "@/pages/ChatPage";
import MoodPage from "@/pages/MoodPage";
import WellnessPage from "@/pages/WellnessPage";
import ContactPage from "@/pages/ContactPage";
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
      <div className="min-h-screen flex items-center justify-center gradient-page">
        <div className="text-center animate-pulse">
          <p className="text-2xl font-display font-bold text-foreground">Cerebropeace</p>
          <p className="text-sm text-muted-foreground mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  // Not logged in → show welcome/auth
  if (!auth.user) {
    return (
      <Routes>
        <Route path="*" element={<WelcomePage onSignUp={auth.signUp} onSignIn={auth.signIn} />} />
      </Routes>
    );
  }

  // Logged in but not onboarded → show onboarding
  if (!auth.profile?.onboarded) {
    return (
      <Routes>
        <Route
          path="*"
          element={
            <OnboardingPage
              onComplete={auth.saveProfile}
            />
          }
        />
      </Routes>
    );
  }

  // Build a UserProfile from DB profile for components that need it
  const userProfile = {
    name: auth.profile.name || "",
    aiName: auth.profile.ai_name || "",
    gender: auth.profile.gender || "",
    age: auth.profile.age || "",
    country: auth.profile.country || "",
  };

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
      <Route path="/" element={<HomePage profile={userProfile} selectedBot={store.selectedBot} />} />
      <Route
        path="/chat"
        element={
          <ChatPage
            profile={userProfile}
            selectedBot={store.selectedBot}
            sessions={store.chatSessions}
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
      <Route path="/contact" element={<ContactPage />} />
      <Route
        path="/settings"
        element={
          <SettingsPage
            profile={userProfile}
            saveProfile={(p) => {
              store.saveProfile(p);
              auth.saveProfile({
                name: p.name,
                ai_name: p.aiName,
                gender: p.gender,
                age: p.age,
                country: p.country,
              });
            }}
            logout={async () => { await auth.signOut(); store.logout(); }}
            deleteAccount={async () => { await auth.deleteAccount(); store.deleteAccount(); }}
          />
        }
      />
      <Route path="/bot-select" element={<BotSelectPage onSelect={store.setSelectedBot} currentBot={store.selectedBot} />} />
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
