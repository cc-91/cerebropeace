import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChevronLeft, ChevronRight } from "lucide-react";

const StreakCalendar = () => {
  const [activeDates, setActiveDates] = useState<Set<string>>(new Set());
  const [pointsByDate, setPointsByDate] = useState<Record<string, number>>({});
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const start = new Date(month.getFullYear(), month.getMonth(), 1)
        .toISOString().split("T")[0];
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 0)
        .toISOString().split("T")[0];

      const { data } = await supabase
        .from("activity_log")
        .select("activity_date, points_earned")
        .eq("user_id", user.id)
        .gte("activity_date", start)
        .lte("activity_date", end);

      if (cancelled || !data) return;
      const set = new Set<string>();
      const totals: Record<string, number> = {};
      for (const row of data) {
        set.add(row.activity_date);
        totals[row.activity_date] = (totals[row.activity_date] || 0) + (row.points_earned || 0);
      }
      setActiveDates(set);
      setPointsByDate(totals);
    })();
    return () => { cancelled = true; };
  }, [month]);

  const monthName = month.toLocaleString("default", { month: "long", year: "numeric" });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const todayStr = new Date().toISOString().split("T")[0];

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const dateKey = (day: number) => {
    const m = String(month.getMonth() + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${month.getFullYear()}-${m}-${d}`;
  };

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4 text-foreground" />
        </button>
        <h3 className="font-display font-semibold text-sm text-foreground">{monthName}</h3>
        <button
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4 text-foreground" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="text-[10px] text-center text-muted-foreground font-display">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={i} />;
          const key = dateKey(day);
          const active = activeDates.has(key);
          const isToday = key === todayStr;
          const pts = pointsByDate[key] || 0;
          return (
            <div
              key={i}
              title={active ? `${pts} ⚡ earned` : undefined}
              className={`
                aspect-square rounded-lg flex items-center justify-center text-[11px] font-display relative
                ${active ? "gradient-lavender text-primary-foreground font-bold shadow-sm" : "bg-muted/40 text-muted-foreground"}
                ${isToday ? "ring-2 ring-primary" : ""}
              `}
            >
              {day}
              {active && (
                <span className="absolute -top-0.5 -right-0.5 text-[8px]">⚡</span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-muted-foreground text-center mt-3 font-display">
        Active days are highlighted ✨ Keep your streak alive!
      </p>
    </div>
  );
};

export default StreakCalendar;
