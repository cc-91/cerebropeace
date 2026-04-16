import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { BotType, ChatMessage, ChatSession } from "@/lib/store";

export function useChatDb(userId: string | undefined) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Load sessions from DB
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    
    const load = async () => {
      const { data: sessionsData } = await supabase
        .from("chat_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!sessionsData || sessionsData.length === 0) {
        setSessions([]);
        setLoading(false);
        return;
      }

      const sessionIds = sessionsData.map((s) => s.id);
      const { data: messagesData } = await supabase
        .from("chat_messages")
        .select("*")
        .in("session_id", sessionIds)
        .order("created_at", { ascending: true });

      const messagesBySession = new Map<string, ChatMessage[]>();
      (messagesData || []).forEach((m) => {
        const list = messagesBySession.get(m.session_id) || [];
        list.push({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
          timestamp: new Date(m.created_at),
        });
        messagesBySession.set(m.session_id, list);
      });

      const mapped: ChatSession[] = sessionsData.map((s) => ({
        id: s.id,
        title: s.title,
        messages: messagesBySession.get(s.id) || [],
        createdAt: new Date(s.created_at),
        botType: s.bot_type as BotType,
      }));

      setSessions(mapped);
      setLoading(false);
    };

    load();
  }, [userId]);

  const createChat = useCallback(async (botType: BotType): Promise<ChatSession> => {
    const session: ChatSession = {
      id: crypto.randomUUID(),
      title: "New conversation",
      messages: [],
      createdAt: new Date(),
      botType,
    };

    setSessions((prev) => [session, ...prev]);

    if (userId) {
      await supabase.from("chat_sessions").insert({
        id: session.id,
        user_id: userId,
        bot_type: botType,
        title: session.title,
      });
    }

    return session;
  }, [userId]);

  const addMessage = useCallback(async (sessionId: string, msg: ChatMessage) => {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      const messages = [...s.messages, msg];
      const title = s.messages.length === 0 ? msg.content.slice(0, 40) + "..." : s.title;
      return { ...s, messages, title };
    }));

    if (userId) {
      await supabase.from("chat_messages").insert({
        id: msg.id,
        session_id: sessionId,
        user_id: userId,
        role: msg.role,
        content: msg.content,
      });

      // Update title on first message
      const session = sessions.find((s) => s.id === sessionId);
      if (session && session.messages.length === 0) {
        await supabase.from("chat_sessions").update({
          title: msg.content.slice(0, 40) + "...",
        }).eq("id", sessionId);
      }
    }
  }, [userId, sessions]);

  const editMessage = useCallback(async (sessionId: string, messageId: string, newContent: string) => {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      return { ...s, messages: s.messages.map((m) => m.id === messageId ? { ...m, content: newContent } : m) };
    }));

    if (userId) {
      // Delete and reinsert since we only have insert access via RLS for messages
      // Actually we have ALL access, so update works
      await supabase.from("chat_messages").update({ content: newContent }).eq("id", messageId);
    }
  }, [userId]);

  const deleteMessage = useCallback(async (sessionId: string, messageId: string) => {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      return { ...s, messages: s.messages.filter((m) => m.id !== messageId) };
    }));

    if (userId) {
      await supabase.from("chat_messages").delete().eq("id", messageId);
    }
  }, [userId]);

  const deleteSession = useCallback(async (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));

    if (userId) {
      await supabase.from("chat_sessions").delete().eq("id", sessionId);
    }
  }, [userId]);

  return { sessions, loading, createChat, addMessage, editMessage, deleteMessage, deleteSession };
}
