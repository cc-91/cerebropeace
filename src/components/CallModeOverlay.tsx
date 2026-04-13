import { Phone, PhoneOff } from "lucide-react";
import type { BotType } from "@/lib/store";
import botMaleImg from "@/assets/bot-male.png";
import botFemaleImg from "@/assets/bot-female.png";
import botNeutralImg from "@/assets/bot-neutral.png";

const botImages = { male: botMaleImg, female: botFemaleImg, neutral: botNeutralImg };

interface CallModeOverlayProps {
  bot: BotType;
  aiName: string;
  onEnd: () => void;
}

const CallModeOverlay = ({ bot, aiName, onEnd }: CallModeOverlayProps) => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gradient-page animate-fade-in">
    {/* Pulsing avatar */}
    <div className="relative mb-8">
      <div className="absolute inset-0 rounded-full bg-primary/30 animate-pulse scale-125" />
      <img
        src={botImages[bot]}
        alt={aiName}
        className="w-28 h-28 rounded-full relative z-10 ring-4 ring-primary/40 animate-float"
        width={112}
        height={112}
      />
    </div>

    <h2 className="text-xl font-display font-bold text-foreground mb-1">
      Talking with {aiName}
    </h2>
    <p className="text-sm text-muted-foreground mb-2">
      🎙️ Listening... speak naturally
    </p>
    <p className="text-xs text-muted-foreground/60 mb-10">
      Your companion will respond with voice automatically
    </p>

    {/* End call button */}
    <button
      onClick={onEnd}
      className="p-5 rounded-full bg-destructive text-destructive-foreground shadow-lg hover:scale-105 transition-transform"
    >
      <PhoneOff className="w-7 h-7" />
    </button>
    <span className="text-xs text-muted-foreground mt-3">Tap to end call</span>
  </div>
);

export default CallModeOverlay;
