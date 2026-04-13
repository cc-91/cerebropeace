import { Home, MessageCircle, Smile, Sparkles, Settings } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/chat", icon: MessageCircle, label: "Chat" },
  { path: "/mood", icon: Smile, label: "Mood" },
  { path: "/wellness", icon: Sparkles, label: "Wellness" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 glass-strong border-t border-white/30">
      <div className="flex items-center justify-around py-2 px-1 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`
                flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-300
                ${active ? "text-primary scale-105" : "text-muted-foreground hover:text-foreground"}
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-display font-medium">{label}</span>
              {active && <div className="w-1 h-1 rounded-full bg-primary mt-0.5" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
