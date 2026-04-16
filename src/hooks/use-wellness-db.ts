import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  neuropoints: number;
  lastActivityDate: string | null;
}

export interface ActivityDay {
  date: string;
  activities: string[];
  points: number;
}

export function useWellnessDb(userId: string | undefined) {
  const [completedGoals, setCompletedGoals] = useState<Set<number>>(new Set());
  const [streak, setStreak] = useState<StreakData>({ currentStreak: 0, longestStreak: 0, neuropoints: 0, lastActivityDate: null });
  const [activityDays, setActivityDays] = useState<Map<string, ActivityDay>>(new Map());
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  // Load data on mount
  useEffect(() => {
    if (!userId) { setLoading(false); return; }

    const load = async () => {
      // Load today's goals
      const { data: goalsData } = await supabase
        .from("daily_goals")
        .select("goal_index")
        .eq("user_id", userId)
        .eq("completed_date", today);

      if (goalsData) {
        setCompletedGoals(new Set(goalsData.map((g) => g.goal_index)));
      }

      // Load streak
      const { data: streakData } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (streakData) {
        // Check if streak should reset (missed a day)
        const lastDate = streakData.last_activity_date;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        let currentStreak = streakData.current_streak;
        if (lastDate && lastDate !== today && lastDate !== yesterdayStr) {
          currentStreak = 0;
          await supabase.from("user_streaks").update({ current_streak: 0 }).eq("user_id", userId);
        }

        setStreak({
          currentStreak,
          longestStreak: streakData.longest_streak,
          neuropoints: streakData.neuropoints,
          lastActivityDate: streakData.last_activity_date,
        });
      }

      // Load activity log for calendar (last 60 days)
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
      const { data: activityData } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", userId)
        .gte("activity_date", sixtyDaysAgo.toISOString().split("T")[0]);

      if (activityData) {
        const map = new Map<string, ActivityDay>();
        activityData.forEach((a) => {
          const existing = map.get(a.activity_date) || { date: a.activity_date, activities: [], points: 0 };
          existing.activities.push(a.activity_type);
          existing.points += a.points_earned;
          map.set(a.activity_date, existing);
        });
        setActivityDays(map);
      }

      setLoading(false);
    };

    load();
  }, [userId, today]);

  const toggleGoal = useCallback(async (goalIndex: number) => {
    if (!userId) return;
    
    const isCompleted = completedGoals.has(goalIndex);
    const next = new Set(completedGoals);

    if (isCompleted) {
      next.delete(goalIndex);
      await supabase.from("daily_goals").delete()
        .eq("user_id", userId)
        .eq("goal_index", goalIndex)
        .eq("completed_date", today);
    } else {
      next.add(goalIndex);
      await supabase.from("daily_goals").insert({
        user_id: userId,
        goal_index: goalIndex,
        completed_date: today,
      });
    }

    setCompletedGoals(next);
  }, [userId, completedGoals, today]);

  const logActivity = useCallback(async (activityType: string, points: number) => {
    if (!userId) return;

    await supabase.from("activity_log").insert({
      user_id: userId,
      activity_type: activityType,
      points_earned: points,
      activity_date: today,
    });

    // Upsert streak
    const newNeuropoints = streak.neuropoints + points;
    let newStreak = streak.currentStreak;
    
    if (streak.lastActivityDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      
      if (streak.lastActivityDate === yesterdayStr || streak.lastActivityDate === null) {
        newStreak = streak.currentStreak + 1;
      } else if (streak.lastActivityDate !== today) {
        newStreak = 1;
      }
    }

    const newLongest = Math.max(streak.longestStreak, newStreak);

    const { data: existing } = await supabase
      .from("user_streaks")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (existing) {
      await supabase.from("user_streaks").update({
        current_streak: newStreak,
        longest_streak: newLongest,
        neuropoints: newNeuropoints,
        last_activity_date: today,
        updated_at: new Date().toISOString(),
      }).eq("user_id", userId);
    } else {
      await supabase.from("user_streaks").insert({
        user_id: userId,
        current_streak: newStreak,
        longest_streak: newLongest,
        neuropoints: newNeuropoints,
        last_activity_date: today,
      });
    }

    setStreak({
      currentStreak: newStreak,
      longestStreak: newLongest,
      neuropoints: newNeuropoints,
      lastActivityDate: today,
    });

    // Update local activity map
    setActivityDays((prev) => {
      const map = new Map(prev);
      const existing = map.get(today) || { date: today, activities: [], points: 0 };
      existing.activities.push(activityType);
      existing.points += points;
      map.set(today, existing);
      return map;
    });
  }, [userId, streak, today]);

  return { completedGoals, toggleGoal, streak, activityDays, logActivity, loading };
}
