import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import botNeutralImg from "@/assets/bot-neutral.png";
import AppFooter from "@/components/AppFooter";

interface WelcomePageProps {
  onSignUp: (email: string, password: string) => Promise<any>;
  onSignIn: (email: string, password: string) => Promise<any>;
}

const WelcomePage = ({ onSignUp, onSignIn }: WelcomePageProps) => {
  const [mode, setMode] = useState<"welcome" | "login" | "signup">("welcome");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const err = mode === "signup" ? await onSignUp(email, password) : await onSignIn(email, password);
    setLoading(false);
    if (err) {
      setError(err.message);
    }
  };

  if (mode === "welcome") {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col">
        <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" width={1080} height={1920} />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background/90" />
        <div className="relative flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="mb-8 animate-float">
            <img src={botNeutralImg} alt="Cerebropeace companion" className="w-28 h-28 mx-auto" width={112} height={112} />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-3 animate-slide-up">Cerebropeace</h1>
          <p className="text-base text-muted-foreground font-display mb-2 animate-slide-up max-w-xs">Your AI emotional wellness companion</p>
          <p className="text-sm text-muted-foreground/80 mb-10 animate-slide-up max-w-xs">A safe space to talk, feel, and heal. 💜</p>
          <button
            onClick={() => setMode("signup")}
            className="w-full max-w-xs px-8 py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-bold text-lg hover:scale-105 transition-all duration-300 shadow-2xl animate-scale-in"
          >
            Get Started
          </button>
          <button
            onClick={() => setMode("login")}
            className="mt-4 text-sm text-muted-foreground font-display hover:text-foreground transition-colors animate-fade-in"
          >
            Already have an account? Sign in
          </button>
        </div>
        <div className="relative"><AppFooter /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" width={1080} height={1920} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background/90" />
      <div className="relative flex-1 flex flex-col items-center justify-center px-6">
        <div className="mb-6 animate-float">
          <img src={botNeutralImg} alt="Cerebropeace" className="w-20 h-20 mx-auto" width={80} height={80} />
        </div>
        <h1 className="text-2xl font-display font-bold text-foreground mb-1">
          {mode === "signup" ? "Create Account ✨" : "Welcome Back 💜"}
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          {mode === "signup" ? "Start your wellness journey" : "Your companion missed you"}
        </p>

        <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
            className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={6}
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all pr-12"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p className="text-destructive text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-8 py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-bold text-lg hover:scale-105 transition-all duration-300 shadow-2xl disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "signup" ? "Sign Up" : "Sign In"}
          </button>
        </form>

        <button
          onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); }}
          className="mt-4 text-sm text-muted-foreground font-display hover:text-foreground transition-colors"
        >
          {mode === "signup" ? "Already have an account? Sign in" : "New here? Create account"}
        </button>
      </div>
      <div className="relative"><AppFooter /></div>
    </div>
  );
};

export default WelcomePage;
