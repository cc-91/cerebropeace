import { useNavigate } from "react-router-dom";
import { MessageCircle, Smile, Sparkles, Heart } from "lucide-react";
import type { UserProfile, BotType } from "@/lib/store";
import botMaleImg from "@/assets/bot-male.png";
import botFemaleImg from "@/assets/bot-female.png";
import botNeutralImg from "@/assets/bot-neutral.png";
import AppFooter from "@/components/AppFooter";
import BottomNav from "@/components/BottomNav";

const botImages = { male: botMaleImg, female: botFemaleImg, neutral: botNeutralImg };
const botLabels = { male: "your protector 💙", female: "your comforter 🩷", neutral: "your guide 🤍" };

interface HomePageProps {
  profile: UserProfile;
  selectedBot: BotType;
}

const HomePage = ({ profile, selectedBot }: HomePageProps) => {
  const navigate = useNavigate();

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const actions = [
    {
      label: "Chat with " + profile.aiName,
      desc: "Talk about anything on your mind",
      icon: MessageCircle,
      path: "/chat",
      gradient: "gradient-lavender",
    },
    {
      label: "Log your mood",
      desc: "How are you feeling right now?",
      icon: Smile,
      path: "/mood",
      gradient: "gradient-blush",
    },
    {
      label: "Wellness corner",
      desc: "Meditations, goals & affirmations",
      icon: Sparkles,
      path: "/wellness",
      gradient: "gradient-blue",
    },
  ];

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 pb-6 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <p className="text-sm text-muted-foreground font-display">{greeting()},</p>
            <h1 className="text-2xl font-display font-bold text-foreground">{profile.name} ✨</h1>
          </div>
          <button
            onClick={() => navigate("/bot-select")}
            className="w-14 h-14 rounded-2xl bg-primary/10 p-2 animate-float hover:scale-110 transition-transform"
          >
            <img src={botImages[selectedBot]} alt="Bot" className="w-full h-full object-contain" width={56} height={56} />
          </button>
        </div>

        {/* Companion card */}
        <div className="glass-card p-5 mb-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-3">
            <Heart className="w-5 h-5 text-accent" />
            <span className="font-display font-semibold text-foreground">{profile.aiName}</span>
            <span className="text-xs text-muted-foreground">— {botLabels[selectedBot]}</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            I'm here whenever you need me. Let's make today a good one, {profile.name}. 💜
          </p>
        </div>

        {/* Quick actions */}
        <div className="space-y-3">
          {actions.map(({ label, desc, icon: Icon, path, gradient }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="w-full glass-card p-4 flex items-center gap-4 text-left hover:scale-[1.02] transition-all duration-300 animate-slide-up"
            >
              <div className={`w-12 h-12 rounded-2xl ${gradient} flex items-center justify-center shrink-0`}>
                <Icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-foreground text-sm">{label}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default HomePage;
