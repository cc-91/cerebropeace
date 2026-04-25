import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Badge {
  threshold: number;
  label: string;
  emoji: string;
  description: string;
  color: string;
}

export const BADGES: Badge[] = [
  { threshold: 10, label: "First Spark", emoji: "✨", description: "You've started your wellness journey", color: "gradient-blue" },
  { threshold: 50, label: "Mindful Beginner", emoji: "🌱", description: "Building healthy habits", color: "gradient-calm" },
  { threshold: 100, label: "Calm Achiever", emoji: "🧘", description: "100 NeuroPoints — you're glowing!", color: "gradient-lavender" },
  { threshold: 250, label: "Wellness Warrior", emoji: "🦋", description: "Consistency unlocked", color: "gradient-blush" },
  { threshold: 500, label: "Serenity Sage", emoji: "🌸", description: "500 NeuroPoints — radiant mind", color: "gradient-blush" },
  { threshold: 1000, label: "Mind Master", emoji: "🌟", description: "1,000 NeuroPoints — incredible discipline", color: "gradient-lavender" },
  { threshold: 2500, label: "NeuroLegend", emoji: "👑", description: "Top tier — you inspire others", color: "gradient-blue" },
];

export type ActivityType =
  | "mood_log"
  | "goal_complete"
  | "chat_message"
  | "meditation"
  | "affirmation";

const POINT_VALUES: Record<ActivityType, number> = {
  mood_log: 5,
  goal_complete: 10,
  chat_message: 2,
  meditation: 15,
  affirmation: 3,
};

export function useNeuroPoints() {
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Load on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) setLoading(false);
        return;
      }
      if (!cancelled) setUserId(user.id);

      const { data } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (data) {
        setPoints(data.neuropoints || 0);
        setStreak(data.current_streak || 0);
        setLongestStreak(data.longest_streak || 0);
      } else {
        // Create initial row
        await supabase.from("user_streaks").insert({
          user_id: user.id,
          neuropoints: 0,
          current_streak: 0,
          longest_streak: 0,
        });
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const awardPoints = useCallback(
    async (activity: ActivityType) => {
      if (!userId) return null;
      const earned = POINT_VALUES[activity];
      const newTotal = points + earned;
      const previousMilestone = highestBadge(points);
      const newMilestone = highestBadge(newTotal);
      const today = new Date().toISOString().split("T")[0];

      // Optimistic update
      setPoints(newTotal);

      // Log activity
      await supabase.from("activity_log").insert({
        user_id: userId,
        activity_type: activity,
        points_earned: earned,
        activity_date: today,
      });

      // Update streak / points
      const { data: existing } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      const lastDate = existing?.last_activity_date;
      let newStreak = existing?.current_streak || 0;
      if (lastDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
        newStreak = lastDate === yesterday ? newStreak + 1 : 1;
      }
      const newLongest = Math.max(existing?.longest_streak || 0, newStreak);

      await supabase
        .from("user_streaks")
        .update({
          neuropoints: newTotal,
          current_streak: newStreak,
          longest_streak: newLongest,
          last_activity_date: today,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);

      setStreak(newStreak);
      setLongestStreak(newLongest);

      // Return newly unlocked badge if any
      if (newMilestone && (!previousMilestone || newMilestone.threshold > previousMilestone.threshold)) {
        return newMilestone;
      }
      return null;
    },
    [userId, points]
  );

  return { points, streak, longestStreak, loading, awardPoints };
}

function highestBadge(pts: number): Badge | null {
  let best: Badge | null = null;
  for (const b of BADGES) {
    if (pts >= b.threshold) best = b;
  }
  return best;
}

export function getEarnedBadges(pts: number): Badge[] {
  return BADGES.filter((b) => pts >= b.threshold);
}

export function getNextBadge(pts: number): Badge | null {
  return BADGES.find((b) => pts < b.threshold) || null;
}
