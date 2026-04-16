import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Sparkles, Target, Heart, Calendar, Flame, Star, ChevronLeft, ChevronRight } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";
import type { StreakData, ActivityDay } from "@/hooks/use-wellness-db";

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

interface WellnessPageProps {
  completedGoals: Set<number>;
  toggleGoal: (index: number) => void;
  streak: StreakData;
  activityDays: Map<string, ActivityDay>;
  logActivity: (type: string, points: number) => void;
}

const WellnessPage = ({ completedGoals, toggleGoal, streak, activityDays, logActivity }: WellnessPageProps) => {
  const [activeTab, setActiveTab] = useState<"meditate" | "affirm" | "goals" | "streak">("meditate");
  const [meditating, setMeditating] = useState(false);
  const [timeLeft, setTimeLeft] = useState(13 * 60);
  const [affirmIndex, setAffirmIndex] = useState(0);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const meditationLogged = useRef(false);

  useEffect(() => {
    if (meditating && timeLeft > 0) {
      intervalRef.current = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [meditating, timeLeft]);

  useEffect(() => {
    if (timeLeft <= 0) {
      setMeditating(false);
      clearInterval(intervalRef.current);
      if (!meditationLogged.current) {
        logActivity("meditation", 20);
        meditationLogged.current = true;
      }
    }
  }, [timeLeft, logActivity]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const handleToggleGoal = (i: number) => {
    const wasCompleted = completedGoals.has(i);
    toggleGoal(i);
    if (!wasCompleted) {
      logActivity("goal_completed", 10);
    }
  };

  const handleAffirmation = () => {
    setAffirmIndex((i) => (i + 1) % AFFIRMATIONS.length);
    logActivity("affirmation", 5);
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const today = new Date().toISOString().split("T")[0];

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(calendarMonth);
    const firstDay = getFirstDayOfMonth(calendarMonth);
    const days = [];
    const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const activity = activityDays.get(dateStr);
      const isToday = dateStr === today;
      const hasActivity = !!activity;

      days.push(
        <div
          key={d}
          className={`
            relative w-full aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-display transition-all
            ${isToday ? "ring-2 ring-primary" : ""}
            ${hasActivity ? "glass-strong" : ""}
          `}
        >
          <span className={hasActivity ? "text-foreground font-semibold" : "text-muted-foreground"}>{d}</span>
          {hasActivity && (
            <div className="flex gap-0.5 mt-0.5">
              <Flame className="w-2.5 h-2.5 text-primary" />
              <span className="text-[8px] text-primary">+{activity!.points}</span>
            </div>
          )}
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))} className="p-2 rounded-xl hover:bg-primary/10 transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <span className="font-display font-semibold text-foreground text-sm">
            {calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))} className="p-2 rounded-xl hover:bg-primary/10 transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map((d) => (
            <div key={d} className="text-center text-[10px] font-display text-muted-foreground font-medium">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">{days}</div>
      </div>
    );
  };

  const tabs = [
    { key: "meditate" as const, label: "Meditate", icon: Heart },
    { key: "affirm" as const, label: "Affirm", icon: Sparkles },
    { key: "goals" as const, label: "Goals", icon: Target },
    { key: "streak" as const, label: "Streak", icon: Calendar },
  ];

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-2 animate-slide-up">
          <h1 className="text-2xl font-display font-bold text-foreground">Wellness Corner 🧘</h1>
          <div className="flex items-center gap-1.5 glass-strong px-3 py-1.5 rounded-2xl">
            <Star className="w-4 h-4 text-primary" />
            <span className="font-display font-bold text-sm text-foreground">{streak.neuropoints}</span>
            <span className="text-[10px] text-muted-foreground">NP</span>
          </div>
        </div>

        {/* Streak banner */}
        <div className="glass-card p-3 mb-6 flex items-center gap-3 animate-slide-up">
          <div className="w-10 h-10 rounded-xl gradient-lavender flex items-center justify-center">
            <Flame className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Current Streak</p>
            <p className="font-display font-bold text-foreground">{streak.currentStreak} day{streak.currentStreak !== 1 ? "s" : ""} 🔥</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Best</p>
            <p className="font-display font-semibold text-sm text-foreground">{streak.longestStreak}d</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-6 animate-slide-up">
          Nurture your mind, one moment at a time.
        </p>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-8 overflow-x-auto">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`
                flex-1 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 font-display text-xs font-medium transition-all duration-300 whitespace-nowrap
                ${activeTab === key ? "glass-strong text-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"}
              `}
            >
              <Icon className="w-3.5 h-3.5" />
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
            <p className="text-sm text-muted-foreground mb-2">Close your eyes. Breathe deeply. Be present.</p>
            <p className="text-xs text-primary mb-6">Complete to earn 20 NeuroPoints ✨</p>
            <div className="flex gap-3">
              <button
                onClick={() => setMeditating(!meditating)}
                className="px-8 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg flex items-center gap-2"
              >
                {meditating ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {meditating ? "Pause" : "Start"}
              </button>
              <button
                onClick={() => { setMeditating(false); setTimeLeft(13 * 60); meditationLogged.current = false; }}
                className="p-3 rounded-2xl glass hover:scale-105 transition-all"
              >
                <RotateCcw className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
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
            <p className="text-xs text-primary mb-4">Each affirmation earns 5 NeuroPoints 💜</p>
            <button
              onClick={handleAffirmation}
              className="px-8 py-3 rounded-2xl gradient-blush text-accent-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg"
            >
              Next affirmation ✨
            </button>
          </div>
        )}

        {/* Goals */}
        {activeTab === "goals" && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">Small steps, big impact. ☀️</p>
              <p className="text-xs text-primary font-display">+10 NP each ✨</p>
            </div>
            <p className="text-xs text-muted-foreground/70 mb-2">Goals reset daily at midnight for a fresh start 🌅</p>
            {GOALS.map((goal, i) => (
              <button
                key={i}
                onClick={() => handleToggleGoal(i)}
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

        {/* Streak Calendar */}
        {activeTab === "streak" && (
          <div className="animate-fade-in space-y-6">
            {/* Neuropoints card */}
            <div className="glass-card p-6 text-center">
              <Star className="w-10 h-10 text-primary mx-auto mb-3" />
              <p className="text-3xl font-display font-bold text-foreground">{streak.neuropoints}</p>
              <p className="text-sm text-muted-foreground">NeuroPoints earned</p>
              <div className="flex justify-center gap-6 mt-4">
                <div>
                  <p className="font-display font-bold text-foreground">{streak.currentStreak}</p>
                  <p className="text-xs text-muted-foreground">Current 🔥</p>
                </div>
                <div>
                  <p className="font-display font-bold text-foreground">{streak.longestStreak}</p>
                  <p className="text-xs text-muted-foreground">Best 🏆</p>
                </div>
              </div>
            </div>

            {/* How to earn */}
            <div className="glass-card p-4">
              <p className="font-display font-semibold text-sm text-foreground mb-3">How to earn NeuroPoints</p>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex justify-between"><span>🧘 Complete meditation</span><span className="text-primary font-semibold">+20 NP</span></div>
                <div className="flex justify-between"><span>✅ Complete a goal</span><span className="text-primary font-semibold">+10 NP</span></div>
                <div className="flex justify-between"><span>😌 Log your mood</span><span className="text-primary font-semibold">+5 NP</span></div>
                <div className="flex justify-between"><span>💜 Read an affirmation</span><span className="text-primary font-semibold">+5 NP</span></div>
              </div>
            </div>

            {/* Calendar */}
            <div className="glass-card p-4">
              <p className="font-display font-semibold text-sm text-foreground mb-3">Activity Calendar</p>
              {renderCalendar()}
            </div>
          </div>
        )}
      </div>
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default WellnessPage;
