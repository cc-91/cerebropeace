import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "@/lib/store";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  onboarded: boolean;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    onboarded: false,
    loading: true,
  });

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (data) {
      const profile: UserProfile = {
        name: data.name || "",
        aiName: data.ai_name || "",
        gender: data.gender || "",
        age: data.age || "",
        country: data.country || "",
        avatarId: (data as any).avatar_id || "a1",
      };
      setState((s) => ({
        ...s,
        profile: data.onboarded ? profile : null,
        onboarded: data.onboarded,
        loading: false,
      }));
    } else {
      setState((s) => ({ ...s, profile: null, onboarded: false, loading: false }));
    }
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const user = session?.user ?? null;
        setState((s) => ({ ...s, user }));
        if (user) {
          setTimeout(() => fetchProfile(user.id), 0);
        } else {
          setState({ user: null, profile: null, onboarded: false, loading: false });
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user ?? null;
      setState((s) => ({ ...s, user }));
      if (user) {
        fetchProfile(user.id);
      } else {
        setState((s) => ({ ...s, loading: false }));
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    });
    if (error) return error;
    // Supabase returns a user with empty identities when the email is already registered
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { message: "An account with this email already exists. Please sign in instead." } as any;
    }
    return null;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return error;
  }, []);

  const saveProfile = useCallback(
    async (p: UserProfile) => {
      if (!state.user) return;
      const { error } = await supabase.from("profiles").upsert({
        id: state.user.id,
        name: p.name,
        ai_name: p.aiName,
        gender: p.gender,
        age: p.age,
        country: p.country,
        avatar_id: p.avatarId || "a1",
        onboarded: true,
        updated_at: new Date().toISOString(),
      } as any);
      if (!error) {
        setState((s) => ({ ...s, profile: p, onboarded: true }));
      }
      return error;
    },
    [state.user]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const deleteAccount = useCallback(async () => {
    // Sign out — full account deletion would require a backend function
    await supabase.auth.signOut();
  }, []);

  return {
    ...state,
    signUp,
    signIn,
    resetPassword,
    updatePassword,
    saveProfile,
    logout,
    deleteAccount,
    refetchProfile: () => state.user && fetchProfile(state.user.id),
  };
}
