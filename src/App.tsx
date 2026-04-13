import { useNavigate } from "react-router-dom";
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
  const store = useAppStore();

  // Not onboarded
  if (!store.profile) {
    return (
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage onComplete={(p) => store.saveProfile(p)} />} />
        <Route path="*" element={<WelcomePage />} />
      </Routes>
    );
  }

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
      <Route path="/" element={<HomePage profile={store.profile} selectedBot={store.selectedBot} />} />
      <Route
        path="/chat"
        element={
          <ChatPage
            profile={store.profile}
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
            profile={store.profile}
            onSaveProfile={store.saveProfile}
            onLogout={store.logout}
            onDeleteAccount={store.deleteAccount}
            selectedBot={store.selectedBot}
          />
        }
      />
      <Route path="/bot-select" element={<BotSelectPage onSelect={store.setSelectedBot} currentBot={store.selectedBot} />} />
      <Route path="/onboarding" element={<Navigate to="/" replace />} />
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
