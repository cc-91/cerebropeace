import { useState } from "react";
import { MOODS, type MoodType } from "@/lib/store";

interface MoodSelectorProps {
  onSelect: (mood: MoodType) => void;
  selected?: MoodType | null;
}

const MoodSelector = ({ onSelect, selected }: MoodSelectorProps) => {
  const [hoveredMood, setHoveredMood] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
      {MOODS.map((mood) => (
        <button
          key={mood.type}
          onClick={() => onSelect(mood.type)}
          onMouseEnter={() => setHoveredMood(mood.type)}
          onMouseLeave={() => setHoveredMood(null)}
          className={`
            flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all duration-300
            ${selected === mood.type
              ? "glass-strong scale-105 ring-2 ring-primary/40"
              : "glass hover:scale-105"
            }
            ${hoveredMood === mood.type ? "shadow-lg" : ""}
          `}
        >
          <span className="text-2xl">{mood.emoji}</span>
          <span className="text-xs font-display font-medium text-foreground/80">{mood.label}</span>
        </button>
      ))}
    </div>
  );
};

export default MoodSelector;
