import { useState } from "react";
import MoodSelector from "@/components/MoodSelector";
import type { MoodType, MoodEntry } from "@/lib/store";
import { MOODS } from "@/lib/store";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";

interface MoodPageProps {
  moodLog: MoodEntry[];
  onAddMood: (mood: MoodType, note?: string) => void;
}

const MoodPage = ({ moodLog, onAddMood }: MoodPageProps) => {
  const [selected, setSelected] = useState<MoodType | null>(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!selected) return;
    onAddMood(selected, note || undefined);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setSelected(null);
      setNote("");
    }, 2000);
  };

  const recentMoods = moodLog.slice(0, 7);

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">
          How are you feeling? 🌈
        </h1>
        <p className="text-sm text-muted-foreground mb-8 animate-slide-up">
          Your emotions are valid. Let's check in.
        </p>

        <div className="animate-slide-up">
          <MoodSelector onSelect={setSelected} selected={selected} />
        </div>

        {selected && (
          <div className="mt-6 animate-fade-in">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Want to add a note? (optional)"
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none h-24 text-sm"
            />
            <button
              onClick={handleSave}
              className="w-full mt-3 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-[1.02] transition-all shadow-lg"
            >
              {saved ? "Saved! 💜" : "Save mood"}
            </button>
          </div>
        )}

        {/* History */}
        {recentMoods.length > 0 && (
          <div className="mt-10 animate-slide-up">
            <h2 className="font-display font-semibold text-foreground mb-4">Recent moods</h2>
            <div className="space-y-2">
              {recentMoods.map((entry) => {
                const m = MOODS.find((x) => x.type === entry.mood);
                return (
                  <div key={entry.id} className="glass-card p-3 flex items-center gap-3">
                    <span className="text-xl">{m?.emoji}</span>
                    <div className="flex-1">
                      <span className="text-sm font-display font-medium text-foreground">{m?.label}</span>
                      {entry.note && <p className="text-xs text-muted-foreground mt-0.5">{entry.note}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default MoodPage;
