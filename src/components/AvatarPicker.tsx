import { Check } from "lucide-react";
import { AVATARS } from "@/lib/avatars";

interface AvatarPickerProps {
  value: string | null | undefined;
  onChange: (id: string) => void;
  /** compact = smaller cards for use inside settings */
  compact?: boolean;
}

const AvatarPicker = ({ value, onChange, compact = false }: AvatarPickerProps) => {
  const size = compact ? "w-20 h-20" : "w-24 h-24 sm:w-28 sm:h-28";
  return (
    <div
      role="radiogroup"
      aria-label="Choose your profile avatar"
      className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4"
    >
      {AVATARS.map((a) => {
        const selected = value === a.id;
        return (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={a.label}
            onClick={() => onChange(a.id)}
            className={`
              relative ${size} rounded-3xl overflow-hidden mx-auto
              transition-all duration-300 hover:scale-[1.06] active:scale-95
              focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
              ${selected
                ? "ring-2 ring-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.18)] scale-[1.04]"
                : "ring-1 ring-border/40 hover:ring-primary/40 shadow-sm"}
            `}
          >
            <img
              src={a.src}
              alt={a.label}
              loading="lazy"
              width={256}
              height={256}
              className="w-full h-full object-cover"
            />
            {selected && (
              <div className="absolute inset-0 bg-primary/10 flex items-end justify-end p-1.5 animate-fade-in">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md">
                  <Check className="w-3.5 h-3.5" />
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default AvatarPicker;
