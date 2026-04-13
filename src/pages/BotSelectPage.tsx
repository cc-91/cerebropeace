import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BotCard from "@/components/BotCard";
import AppFooter from "@/components/AppFooter";
import type { BotType } from "@/lib/store";

interface BotSelectPageProps {
  onSelect: (bot: BotType) => void;
  currentBot: BotType | null;
}

const BotSelectPage = ({ onSelect, currentBot }: BotSelectPageProps) => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<BotType | null>(currentBot);

  const handleContinue = () => {
    if (selected) {
      onSelect(selected);
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen gradient-page flex flex-col">
      <div className="flex-1 flex flex-col items-center px-6 py-12">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 text-center animate-slide-up">
          Choose Your Companion 🌙
        </h1>
        <p className="text-sm text-muted-foreground text-center mb-8 animate-slide-up max-w-xs">
          Each companion has a unique personality that shapes how they connect with you
        </p>

        <div className="w-full max-w-md space-y-4">
          {(["male", "female", "neutral"] as BotType[]).map((type) => (
            <div key={type} className="animate-slide-up">
              <BotCard
                type={type}
                selected={selected === type}
                onSelect={() => setSelected(type)}
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selected}
          className="mt-8 w-full max-w-md px-6 py-4 rounded-2xl gradient-lavender text-primary-foreground
            font-display font-semibold hover:scale-[1.02] transition-all duration-300
            disabled:opacity-40 disabled:hover:scale-100 shadow-lg"
        >
          Continue with this companion
        </button>
      </div>
      <AppFooter />
    </div>
  );
};

export default BotSelectPage;
