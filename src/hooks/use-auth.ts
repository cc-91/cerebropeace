import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

export interface DbProfile {
  id: string;
  name: string | null;
  ai_name: string | null;
  gender: string | null;
  age: string | null;
  country: string | null;
  onboarded: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    setProfile(data as DbProfile | null);
  }, []);

  useEffect(() => {
    // Set up listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const u = session?.user ?? null;
        setUser(u);
        if (u) {
          // Use setTimeout to avoid Supabase deadlock
          setTimeout(() => fetchProfile(u.id), 0);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    // Then check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        fetchProfile(u.id);
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return error;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const saveProfile = useCallback(
    async (data: { name: string; ai_name: string; gender: string; age: string; country: string }) => {
      if (!user) return;
      const { error } = await supabase
        .from("profiles")
        .update({ ...data, onboarded: true, updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (!error) {
        await fetchProfile(user.id);
      }
      return error;
    },
    [user, fetchProfile]
  );

  const deleteAccount = useCallback(async () => {
    // Sign out (account deletion needs server-side admin)
    await signOut();
  }, [signOut]);

  return { user, profile, loading, signUp, signIn, signOut, saveProfile, deleteAccount, refetchProfile: () => user && fetchProfile(user.id) };
}
