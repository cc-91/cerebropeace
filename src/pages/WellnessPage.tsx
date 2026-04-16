import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Sparkles, Target, Heart } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";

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
  const [activeTab, setActiveTab] = useState<"meditate" | "affirm" | "goals">("meditate");
  const [meditating, setMeditating] = useState(false);
  const [timeLeft, setTimeLeft] = useState(13 * 60);
  const [affirmIndex, setAffirmIndex] = useState(0);
  const [completedGoals, setCompletedGoals] = useState<Set<number>>(new Set());
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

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
    }
  }, [timeLeft]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const tabs = [
    { key: "meditate" as const, label: "Meditate", icon: Heart },
    { key: "affirm" as const, label: "Affirm", icon: Sparkles },
    { key: "goals" as const, label: "Goals", icon: Target },
  ];

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">
          Wellness Corner 🧘
        </h1>
        <p className="text-sm text-muted-foreground mb-6 animate-slide-up">
          Nurture your mind, one moment at a time.
        </p>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`
                flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 font-display text-sm font-medium transition-all duration-300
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
                onClick={() => { setMeditating(false); setTimeLeft(13 * 60); }}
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
            <button
              onClick={() => setAffirmIndex((i) => (i + 1) % AFFIRMATIONS.length)}
              className="px-8 py-3 rounded-2xl gradient-blush text-accent-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg"
            >
              Next affirmation ✨
            </button>
          </div>
        )}

        {/* Goals */}
        {activeTab === "goals" && (
          <div className="space-y-3 animate-fade-in">
            <p className="text-sm text-muted-foreground mb-4">Small steps, big impact. ☀️</p>
            {GOALS.map((goal, i) => (
              <button
                key={i}
                onClick={() => setCompletedGoals((prev) => {
                  const next = new Set(prev);
                  next.has(i) ? next.delete(i) : next.add(i);
                  return next;
                })}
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
      </div>
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default WellnessPage;
