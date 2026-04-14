import { useNavigate } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";
import botNeutralImg from "@/assets/bot-neutral.png";
import AppFooter from "@/components/AppFooter";

const WelcomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      <img
        src={heroBg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        width={1080}
        height={1920}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background/90" />

      <div className="relative flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-8 animate-float">
          <img src={botNeutralImg} alt="Cerebropeace companion" className="w-28 h-28 mx-auto" width={112} height={112} />
        </div>

        <h1 className="text-4xl font-display font-bold text-foreground mb-3 animate-slide-up">
          Cerebropeace
        </h1>
        <p className="text-base text-muted-foreground font-display mb-2 animate-slide-up max-w-xs">
          Your AI emotional wellness companion
        </p>
        <p className="text-sm text-muted-foreground/80 mb-10 animate-slide-up max-w-xs">
          A safe space to talk, feel, and heal. 💜
        </p>

        <button
          onClick={() => navigate("/onboarding")}
          className="w-full max-w-xs px-8 py-4 rounded-2xl gradient-lavender text-primary-foreground
            font-display font-bold text-lg hover:scale-105 transition-all duration-300 shadow-2xl animate-scale-in"
        >
          Get Started
        </button>

        <button
          onClick={() => navigate("/onboarding")}
          className="mt-4 text-sm text-muted-foreground font-display hover:text-foreground transition-colors animate-fade-in"
        >
          Already have an account? Sign in
        </button>
      </div>

      <div className="relative">
        <AppFooter />
      </div>
    </div>
  );
};

export default WelcomePage;
