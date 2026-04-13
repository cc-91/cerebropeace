import type { BotType } from "@/lib/store";
import botMaleImg from "@/assets/bot-male.png";
import botFemaleImg from "@/assets/bot-female.png";
import botNeutralImg from "@/assets/bot-neutral.png";

const BOT_CONFIG = {
  male: {
    emoji: "💙",
    label: "Male Companion",
    desc: "Structured, logical & protective. A warm, steady presence.",
    img: botMaleImg,
    gradient: "from-bot-male/30 to-bot-male-light/60",
    ring: "ring-bot-male/50",
    bg: "bg-bot-male-light",
  },
  female: {
    emoji: "🩷",
    label: "Female Companion",
    desc: "Soft, comforting & emotionally expressive. Always there for you.",
    img: botFemaleImg,
    gradient: "from-bot-female/30 to-bot-female-light/60",
    ring: "ring-bot-female/50",
    bg: "bg-bot-female-light",
  },
  neutral: {
    emoji: "🤍",
    label: "Neutral Companion",
    desc: "Balanced, calm & centered. A peaceful guide through your day.",
    img: botNeutralImg,
    gradient: "from-bot-neutral/30 to-bot-neutral-light/60",
    ring: "ring-bot-neutral/50",
    bg: "bg-bot-neutral-light",
  },
};

interface BotCardProps {
  type: BotType;
  selected: boolean;
  onSelect: () => void;
}

const BotCard = ({ type, selected, onSelect }: BotCardProps) => {
  const config = BOT_CONFIG[type];

  return (
    <button
      onClick={onSelect}
      className={`
        relative w-full p-5 rounded-3xl transition-all duration-500 text-left
        bg-gradient-to-br ${config.gradient} backdrop-blur-lg
        border border-white/40 shadow-lg
        hover:scale-[1.03] hover:shadow-xl
        ${selected ? `scale-[1.03] ring-3 ${config.ring} shadow-2xl` : ""}
      `}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center animate-scale-in">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-primary-foreground">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      )}
      <div className="flex items-center gap-4">
        <div className={`w-20 h-20 rounded-2xl ${config.bg} p-2 flex items-center justify-center animate-float`}>
          <img src={config.img} alt={config.label} className="w-full h-full object-contain" width={80} height={80} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{config.emoji}</span>
            <h3 className="font-display font-bold text-foreground">{config.label}</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{config.desc}</p>
        </div>
      </div>
    </button>
  );
};

export default BotCard;
