import { useState } from "react";
import { Bookmark, BookmarkCheck, Film, Tv, Music } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { EntertainmentPick } from "@/lib/store";

interface PickCardProps {
  pick: EntertainmentPick;
  mood: string | null;
  sourceMessageId: string;
}

const typeIcon: Record<string, typeof Film> = {
  movie: Film,
  drama: Tv,
  music: Music,
};

const PickCard = ({ pick, mood, sourceMessageId }: PickCardProps) => {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const Icon = typeIcon[pick.type] ?? Film;

  const handleSave = async () => {
    if (saved || busy) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Sign in to save picks", variant: "destructive" });
        return;
      }
      const { error } = await supabase.from("chat_bookmarks").insert({
        user_id: user.id,
        title: pick.title,
        language: pick.language,
        pick_type: pick.type,
        reason: pick.reason,
        mood: mood ?? null,
        source_message_id: sourceMessageId,
      });
      if (error) throw error;
      setSaved(true);
      toast({ title: "Saved 💜", description: `${pick.title} added to your bookmarks.` });
    } catch (e) {
      console.error("save pick failed:", e);
      toast({ title: "Couldn't save right now", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-strong rounded-2xl p-3 flex gap-3 items-start max-w-full">
      <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h4 className="font-display font-semibold text-sm text-foreground truncate">{pick.title}</h4>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium uppercase tracking-wide">
            {pick.language}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">{pick.reason}</p>
      </div>
      <button
        onClick={handleSave}
        disabled={saved || busy}
        aria-label={saved ? "Saved" : "Save pick"}
        className={`p-2 rounded-xl transition-all shrink-0 ${
          saved ? "bg-primary/20 text-primary" : "hover:bg-primary/10 text-muted-foreground hover:text-primary"
        }`}
      >
        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
      </button>
    </div>
  );
};

export default PickCard;
