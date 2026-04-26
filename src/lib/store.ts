import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export type BotType = "male" | "female" | "neutral";

export type MoodType = "happy" | "calm" | "excited" | "stressed" | "sad" | "anxious" | "depressed";

export interface UserProfile {
  name: string;
  aiName: string;
  gender: string;
  age: string;
  country: string;
  avatarId?: string;
}

export interface EntertainmentPick {
  title: string;
  language: string;
  type: string; // movie | drama | music
  reason: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  picks?: EntertainmentPick[];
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

  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const [moodLog, setMoodLog] = useState<MoodEntry[]>(() => {
    const saved = localStorage.getItem("cp_moods");
    return saved ? JSON.parse(saved) : [];
  });

  // Load chats from Supabase whenever auth changes
  useEffect(() => {
    let cancelled = false;

    const loadChats = async (uid: string) => {
      const { data: sessions } = await supabase
        .from("chat_sessions")
        .select("*")
        .eq("user_id", uid)
        .order("updated_at", { ascending: false });

      if (cancelled || !sessions) return;

      const sessionIds = sessions.map((s) => s.id);
      let messagesBySession: Record<string, ChatMessage[]> = {};

      if (sessionIds.length > 0) {
        const { data: msgs } = await supabase
          .from("chat_messages")
          .select("*")
          .in("session_id", sessionIds)
          .order("created_at", { ascending: true });

        if (msgs) {
          messagesBySession = msgs.reduce((acc, m: any) => {
            (acc[m.session_id] ||= []).push({
              id: m.id,
              role: m.role as "user" | "assistant",
              content: m.content,
              timestamp: new Date(m.created_at),
              picks: Array.isArray(m.picks) ? m.picks : undefined,
            });
            return acc;
          }, {} as Record<string, ChatMessage[]>);
        }
      }

      const enriched: ChatSession[] = sessions.map((s) => ({
        id: s.id,
        title: s.title,
        botType: (s.bot_type as BotType) || "neutral",
        createdAt: new Date(s.created_at),
        messages: messagesBySession[s.id] || [],
      }));

      if (!cancelled) setChatSessions(enriched);
    };

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (user) {
        setUserId(user.id);
        loadChats(user.id);
      } else {
        setUserId(null);
        setChatSessions([]);
      }
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const uid = session?.user?.id || null;
      setUserId(uid);
      if (uid) loadChats(uid);
      else setChatSessions([]);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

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
    setChatSessions((prev) => [session, ...prev]);

    // Persist (fire and forget)
    if (userId) {
      supabase.from("chat_sessions").insert({
        id: session.id,
        user_id: userId,
        title: session.title,
        bot_type: botType,
      }).then(({ error }) => {
        if (error) console.error("Failed to save chat session:", error);
      });
    }
    return session;
  }, [userId]);

  const addMessage = useCallback((sessionId: string, message: ChatMessage) => {
    let newTitle: string | null = null;
    setChatSessions((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== sessionId) return s;
        const messages = [...s.messages, message];
        if (s.messages.length === 0 && message.role === "user") {
          newTitle = message.content.slice(0, 40) + (message.content.length > 40 ? "..." : "");
          return { ...s, messages, title: newTitle };
        }
        return { ...s, messages };
      });
      return updated;
    });

    if (userId) {
      supabase.from("chat_messages").insert({
        id: message.id,
        session_id: sessionId,
        user_id: userId,
        role: message.role,
        content: message.content,
        picks: message.picks ?? null,
      } as any).then(({ error }) => {
        if (error) console.error("Failed to save message:", error);
      });

      const updates: { updated_at: string; title?: string } = { updated_at: new Date().toISOString() };
      if (newTitle) updates.title = newTitle;
      supabase.from("chat_sessions").update(updates).eq("id", sessionId).then(({ error }) => {
        if (error) console.error("Failed to update session:", error);
      });
    }
  }, [userId]);

  const editMessage = useCallback((sessionId: string, messageId: string, newContent: string) => {
    setChatSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      const messages = s.messages.map((m) =>
        m.id === messageId ? { ...m, content: newContent } : m
      );
      return { ...s, messages };
    }));

    if (userId) {
      supabase.from("chat_messages").update({ content: newContent }).eq("id", messageId).then(({ error }) => {
        if (error) console.error("Failed to edit message:", error);
      });
    }
  }, [userId]);

  const deleteMessage = useCallback((sessionId: string, messageId: string) => {
    setChatSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      return { ...s, messages: s.messages.filter((m) => m.id !== messageId) };
    }));

    if (userId) {
      supabase.from("chat_messages").delete().eq("id", messageId).then(({ error }) => {
        if (error) console.error("Failed to delete message:", error);
      });
    }
  }, [userId]);

  const deleteSession = useCallback((sessionId: string) => {
    setChatSessions((prev) => prev.filter((s) => s.id !== sessionId));

    if (userId) {
      supabase.from("chat_messages").delete().eq("session_id", sessionId).then(() => {
        supabase.from("chat_sessions").delete().eq("id", sessionId).then(({ error }) => {
          if (error) console.error("Failed to delete session:", error);
        });
      });
    }
  }, [userId]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("cp_profile");
    localStorage.removeItem("cp_bot");
    localStorage.removeItem("cp_moods");
    window.location.href = "/";
  }, []);

  const deleteAccount = useCallback(async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("cp_profile");
    localStorage.removeItem("cp_bot");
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
