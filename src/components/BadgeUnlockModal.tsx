import { useEffect } from "react";
import confetti from "canvas-confetti";
import type { Badge } from "@/hooks/use-neuropoints";

interface Props {
  badge: Badge | null;
  onClose: () => void;
}

const BadgeUnlockModal = ({ badge, onClose }: Props) => {
  useEffect(() => {
    if (!badge) return;
    // Multi-burst confetti
    const end = Date.now() + 2000;
    const colors = ["#A78BFA", "#F9A8D4", "#93C5FD", "#FDE68A", "#86EFAC"];
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 70,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 70,
        origin: { x: 1, y: 0.7 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.5 },
      colors,
    });
  }, [badge]);

  if (!badge) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/40 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-strong rounded-3xl p-8 mx-6 max-w-sm text-center animate-scale-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs font-display uppercase tracking-widest text-primary mb-3">
          Badge Unlocked
        </p>
        <div
          className={`w-32 h-32 mx-auto rounded-3xl ${badge.color} flex items-center justify-center text-7xl mb-6 animate-float shadow-xl`}
        >
          {badge.emoji}
        </div>
        <h2 className="text-3xl font-display font-bold text-foreground mb-2">
          {badge.label}
        </h2>
        <p className="text-sm text-muted-foreground font-display mb-2">
          {badge.description}
        </p>
        <p className="text-xs font-display text-primary font-semibold mb-6">
          {badge.threshold} ⚡ NeuroPoints
        </p>
        <button
          onClick={onClose}
          className="w-full px-8 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-bold hover:scale-105 transition-all shadow-lg"
        >
          Keep going! 💜
        </button>
      </div>
    </div>
  );
};

export default BadgeUnlockModal;
