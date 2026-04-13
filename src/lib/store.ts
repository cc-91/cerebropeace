import { useState, useCallback } from "react";

export type BotType = "male" | "female" | "neutral";

export type MoodType = "happy" | "calm" | "excited" | "stressed" | "sad" | "anxious" | "depressed";

export interface UserProfile {
  name: string;
  aiName: string;
  gender: string;
  age: string;
  country: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  botType: BotType;
}

export interface MoodEntry {
  id: string;
  mood: MoodType;
  date: Date;
  note?: string;
}

const MOODS: { type: MoodType; emoji: string; label: string; color: string }[] = [
  { type: "happy", emoji: "🙂", label: "Happy", color: "bg-calm-green" },
  { type: "calm", emoji: "😌", label: "Calm", color: "bg-baby-blue" },
  { type: "excited", emoji: "🤩", label: "Excited", color: "bg-blush-pink" },
  { type: "stressed", emoji: "😣", label: "Stressed", color: "bg-accent" },
  { type: "sad", emoji: "😔", label: "Sad", color: "bg-secondary" },
  { type: "anxious", emoji: "😰", label: "Anxious", color: "bg-lavender" },
  { type: "depressed", emoji: "😢", label: "Depressed", color: "bg-muted" },
];

export { MOODS };

export function useAppStore() {
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("cp_profile");
    return saved ? JSON.parse(saved) : null;
  });

  const [selectedBot, setSelectedBotState] = useState<BotType | null>(() => {
    return (localStorage.getItem("cp_bot") as BotType) || null;
  });

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("cp_chats");
    return saved ? JSON.parse(saved) : [];
  });

  const [moodLog, setMoodLog] = useState<MoodEntry[]>(() => {
    const saved = localStorage.getItem("cp_moods");
    return saved ? JSON.parse(saved) : [];
  });

  const saveProfile = useCallback((p: UserProfile) => {
    setProfile(p);
    localStorage.setItem("cp_profile", JSON.stringify(p));
  }, []);

  const setSelectedBot = useCallback((bot: BotType) => {
    setSelectedBotState(bot);
    localStorage.setItem("cp_bot", bot);
  }, []);

  const addMood = useCallback((mood: MoodType, note?: string) => {
    const entry: MoodEntry = {
      id: crypto.randomUUID(),
      mood,
      date: new Date(),
      note,
    };
    setMoodLog((prev) => {
      const updated = [entry, ...prev];
      localStorage.setItem("cp_moods", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const createChat = useCallback((botType: BotType): ChatSession => {
    const session: ChatSession = {
      id: crypto.randomUUID(),
      title: "New conversation",
      messages: [],
      createdAt: new Date(),
      botType,
    };
    setChatSessions((prev) => {
      const updated = [session, ...prev];
      localStorage.setItem("cp_chats", JSON.stringify(updated));
      return updated;
    });
    return session;
  }, []);

  const addMessage = useCallback((sessionId: string, message: ChatMessage) => {
    setChatSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== sessionId) return s;
        const messages = [...s.messages, message];
        const title = s.messages.length === 0 ? message.content.slice(0, 40) + "..." : s.title;
        return { ...s, messages, title };
      });
      localStorage.setItem("cp_chats", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const editMessage = useCallback((sessionId: string, messageId: string, newContent: string) => {
    setChatSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== sessionId) return s;
        const messages = s.messages.map((m) =>
          m.id === messageId ? { ...m, content: newContent } : m
        );
        return { ...s, messages };
      });
      localStorage.setItem("cp_chats", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteMessage = useCallback((sessionId: string, messageId: string) => {
    setChatSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== sessionId) return s;
        const messages = s.messages.filter((m) => m.id !== messageId);
        return { ...s, messages };
      });
      localStorage.setItem("cp_chats", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    setChatSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      localStorage.setItem("cp_chats", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("cp_profile");
    localStorage.removeItem("cp_bot");
    localStorage.removeItem("cp_chats");
    localStorage.removeItem("cp_moods");
    window.location.href = "/";
  }, []);

  const deleteAccount = useCallback(() => {
    localStorage.removeItem("cp_profile");
    localStorage.removeItem("cp_bot");
    localStorage.removeItem("cp_chats");
    localStorage.removeItem("cp_moods");
    window.location.href = "/";
  }, []);

  return {
    profile,
    saveProfile,
    selectedBot,
    setSelectedBot,
    chatSessions,
    createChat,
    addMessage,
    editMessage,
    deleteMessage,
    deleteSession,
    moodLog,
    addMood,
    logout,
    deleteAccount,
  };
}
