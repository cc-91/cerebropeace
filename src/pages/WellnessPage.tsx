import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Sparkles, Target, Heart, Award, Lock, Flame, CalendarDays } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";
import BadgeUnlockModal from "@/components/BadgeUnlockModal";
import StreakCalendar from "@/components/StreakCalendar";
import { useNeuroPoints, BADGES, getEarnedBadges, getNextBadge, type Badge } from "@/hooks/use-neuropoints";
import { supabase } from "@/integrations/supabase/client";

const AFFIRMATIONS = [
  "You are worthy of love and happiness. 💜",
  "It's okay to take things one step at a time. 🌿",
  "You are not your anxiety. You are the sky, not the storm. 🌤️",
  "Your feelings are valid, always. 🫶",
  "You are doing better than you think. ✨",
  "It's okay to rest. You don't always have to be productive. 🌙",
  "You bring light into the world just by being you. 🌟",
  "Healing is not linear, and that's perfectly okay. 🦋",
];

const GOALS = [
  "Drink 8 glasses of water today 💧",
  "Take a 10-minute walk outside 🚶",
  "Write 3 things you're grateful for 📝",
  "Put your phone down for 30 minutes 📱",
  "Do something creative for 15 minutes 🎨",
  "Compliment someone genuinely today 💛",
];

const WellnessPage = () => {
  const [activeTab, setActiveTab] = useState<"meditate" | "affirm" | "goals" | "badges">("meditate");
  const [meditating, setMeditating] = useState(false);
  const [timeLeft, setTimeLeft] = useState(13 * 60);
  const [affirmIndex, setAffirmIndex] = useState(0);
  const [completedGoals, setCompletedGoals] = useState<Set<number>>(new Set());
  const [unlockedBadge, setUnlockedBadge] = useState<Badge | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const meditationAwardedRef = useRef(false);

  const { points, streak, longestStreak, awardPoints } = useNeuroPoints();

  // Load today's completed goals from DB (auto-resets every 24h since filtered by date)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      if (!cancelled) setUserId(user.id);
      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("daily_goals")
        .select("goal_index")
        .eq("user_id", user.id)
        .eq("completed_date", today);
      if (!cancelled && data) {
        setCompletedGoals(new Set(data.map((r) => r.goal_index)));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleAward = async (activity: Parameters<typeof awardPoints>[0]) => {
    const newBadge = await awardPoints(activity);
    if (newBadge) {
      setUnlockedBadge(newBadge);
    }
  };

  const toggleGoal = async (i: number) => {
    const isCompleted = completedGoals.has(i);
    const today = new Date().toISOString().split("T")[0];

    setCompletedGoals((prev) => {
      const next = new Set(prev);
      if (isCompleted) next.delete(i); else next.add(i);
      return next;
    });

    if (!userId) return;
    if (isCompleted) {
      await supabase.from("daily_goals").delete()
        .eq("user_id", userId).eq("goal_index", i).eq("completed_date", today);
    } else {
      await supabase.from("daily_goals").insert({
        user_id: userId, goal_index: i, completed_date: today,
      });
      handleAward("goal_complete");
    }
  };

  useEffect(() => {
    if (meditating && timeLeft > 0) {
      intervalRef.current = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [meditating, timeLeft]);

  useEffect(() => {
    if (timeLeft <= 0 && !meditationAwardedRef.current && meditating) {
      setMeditating(false);
      clearInterval(intervalRef.current);
      meditationAwardedRef.current = true;
      handleAward("meditation");
    }
    if (timeLeft === 13 * 60) meditationAwardedRef.current = false;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const tabs = [
    { key: "meditate" as const, label: "Meditate", icon: Heart },
    { key: "affirm" as const, label: "Affirm", icon: Sparkles },
    { key: "goals" as const, label: "Goals", icon: Target },
    { key: "badges" as const, label: "Badges", icon: Award },
  ];

  const earned = getEarnedBadges(points);
  const next = getNextBadge(points);
  const progressToNext = next
    ? Math.min(100, Math.round(((points - (earned[earned.length - 1]?.threshold || 0)) / (next.threshold - (earned[earned.length - 1]?.threshold || 0))) * 100))
    : 100;

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">
          Wellness Corner 🧘
        </h1>
        <p className="text-sm text-muted-foreground mb-6 animate-slide-up">
          Nurture your mind, one moment at a time.
        </p>

        {/* Streak Stats Panel */}
        <div className="glass-card p-4 mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-accent-foreground" />
              <h2 className="text-sm font-display font-semibold text-foreground">Your Streak Stats</h2>
            </div>
            {next && (
              <span className="text-[10px] font-display text-muted-foreground">
                Next: {next.emoji} in {next.threshold - points} ⚡
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-2xl bg-primary/10 p-2.5 text-center">
              <p className="text-lg font-display font-bold text-foreground leading-tight">{points}</p>
              <p className="text-[10px] text-muted-foreground font-display">⚡ Points</p>
            </div>
            <div className="rounded-2xl bg-accent/20 p-2.5 text-center">
              <p className="text-lg font-display font-bold text-foreground leading-tight">{streak}</p>
              <p className="text-[10px] text-muted-foreground font-display">🔥 Current</p>
            </div>
            <div className="rounded-2xl bg-secondary/40 p-2.5 text-center">
              <p className="text-lg font-display font-bold text-foreground leading-tight">{longestStreak}</p>
              <p className="text-[10px] text-muted-foreground font-display">🏆 Longest</p>
            </div>
            <div className="rounded-2xl bg-muted/40 p-2.5 text-center">
              <p className="text-lg font-display font-bold text-foreground leading-tight">{earned.length}</p>
              <p className="text-[10px] text-muted-foreground font-display">🎖 Badges</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`
                flex-1 min-w-[80px] py-3 rounded-2xl flex items-center justify-center gap-2 font-display text-sm font-medium transition-all duration-300
                ${activeTab === key ? "glass-strong text-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"}
              `}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Meditation */}
        {activeTab === "meditate" && (
          <div className="flex flex-col items-center text-center animate-fade-in">
            <div className={`w-48 h-48 rounded-full gradient-calm flex items-center justify-center mb-8 ${meditating ? "animate-pulse-soft" : ""}`}>
              <span className="text-4xl font-display font-bold text-foreground">{formatTime(timeLeft)}</span>
            </div>
            <h2 className="font-display font-semibold text-foreground mb-2">13-Minute Guided Meditation</h2>
            <p className="text-sm text-muted-foreground mb-6">Close your eyes. Breathe deeply. Be present.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setMeditating(!meditating)}
                className="px-8 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg flex items-center gap-2"
              >
                {meditating ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {meditating ? "Pause" : "Start"}
              </button>
              <button
                onClick={() => { setMeditating(false); setTimeLeft(13 * 60); meditationAwardedRef.current = false; }}
                className="p-3 rounded-2xl glass hover:scale-105 transition-all"
              >
                <RotateCcw className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">Complete a session for +15 ⚡ NeuroPoints</p>
          </div>
        )}

        {/* Affirmations */}
        {activeTab === "affirm" && (
          <div className="flex flex-col items-center text-center animate-fade-in">
            <div className="glass-card p-8 mb-6 w-full">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
              <p className="text-lg font-display font-semibold text-foreground leading-relaxed">
                {AFFIRMATIONS[affirmIndex]}
              </p>
            </div>
            <button
              onClick={() => {
                setAffirmIndex((i) => (i + 1) % AFFIRMATIONS.length);
                handleAward("affirmation");
              }}
              className="px-8 py-3 rounded-2xl gradient-blush text-accent-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg"
            >
              Next affirmation ✨
            </button>
            <p className="text-xs text-muted-foreground mt-4">+3 ⚡ per affirmation read</p>
          </div>
        )}

        {/* Goals */}
        {activeTab === "goals" && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm text-muted-foreground">Small steps, big impact ☀️ (+10 ⚡ each)</p>
              <span className="text-[10px] text-muted-foreground font-display flex items-center gap-1">
                <CalendarDays className="w-3 h-3" /> resets daily
              </span>
            </div>
            {GOALS.map((goal, i) => (
              <button
                key={i}
                onClick={() => toggleGoal(i)}
                className={`
                  w-full glass-card p-4 text-left flex items-center gap-3 transition-all duration-300
                  ${completedGoals.has(i) ? "opacity-60" : "hover:scale-[1.02]"}
                `}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                  completedGoals.has(i) ? "bg-primary border-primary" : "border-border"
                }`}>
                  {completedGoals.has(i) && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-primary-foreground">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm font-display ${completedGoals.has(i) ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {goal}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Badges */}
        {activeTab === "badges" && (
          <div className="space-y-4 animate-fade-in">
            {/* Progress to next */}
            {next ? (
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-display text-muted-foreground">Next: {next.emoji} {next.label}</span>
                  <span className="text-xs font-display font-semibold text-foreground">{points} / {next.threshold}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                  <div
                    className="h-full gradient-lavender transition-all duration-500"
                    style={{ width: `${progressToNext}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="glass-card p-4 text-center">
                <p className="text-sm font-display font-semibold text-foreground">👑 You've unlocked every badge!</p>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              <div className="glass-card p-3 text-center">
                <p className="text-xl font-display font-bold text-foreground">{points}</p>
                <p className="text-[10px] text-muted-foreground">Points</p>
              </div>
              <div className="glass-card p-3 text-center">
                <p className="text-xl font-display font-bold text-foreground">{streak}</p>
                <p className="text-[10px] text-muted-foreground">Day streak</p>
              </div>
              <div className="glass-card p-3 text-center">
                <p className="text-xl font-display font-bold text-foreground">{longestStreak}</p>
                <p className="text-[10px] text-muted-foreground">Longest</p>
              </div>
            </div>

            {/* Streak calendar */}
            <StreakCalendar />

            {/* Badge grid */}
            <div className="grid grid-cols-2 gap-3">
              {BADGES.map((b) => {
                const unlocked = points >= b.threshold;
                return (
                  <div
                    key={b.threshold}
                    className={`glass-card p-4 text-center transition-all ${unlocked ? "ring-2 ring-primary/30" : "opacity-50"}`}
                  >
                    <div className={`w-14 h-14 mx-auto rounded-2xl ${unlocked ? b.color : "bg-muted"} flex items-center justify-center mb-2 text-2xl`}>
                      {unlocked ? b.emoji : <Lock className="w-5 h-5 text-muted-foreground" />}
                    </div>
                    <p className="text-sm font-display font-bold text-foreground">{b.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{b.threshold} ⚡</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{b.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <BadgeUnlockModal badge={unlockedBadge} onClose={() => setUnlockedBadge(null)} />
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default WellnessPage;
