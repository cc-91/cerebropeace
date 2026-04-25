import { useState } from "react";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import botNeutralImg from "@/assets/bot-neutral.png";
import AppFooter from "@/components/AppFooter";
import { lovable } from "@/integrations/lovable";

interface WelcomePageProps {
  onSignIn: (email: string, password: string) => Promise<any>;
  onSignUp: (email: string, password: string) => Promise<any>;
  onResetPassword: (email: string) => Promise<any>;
}

const GoogleButton = ({ label }: { label: string }) => {
  const [busy, setBusy] = useState(false);
  const handleGoogle = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(false);
      alert(result.error.message || "Google sign-in failed");
    }
    // If redirected, browser navigates away; if tokens received, auth listener handles it.
  };
  return (
    <button
      type="button"
      onClick={handleGoogle}
      disabled={busy}
      className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl glass-strong text-foreground font-display font-semibold hover:scale-[1.02] transition-all shadow-md disabled:opacity-60"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4-5.5 4-3.3 0-6-2.7-6-6.1S8.7 5.9 12 5.9c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.7 6.7 2.7 12s4.1 9.5 9.3 9.5c5.4 0 8.9-3.8 8.9-9.1 0-.6-.1-1.1-.2-1.6H12z"/>
      </svg>
      {busy ? "Connecting…" : label}
    </button>
  );
};

type View = "welcome" | "login" | "signup" | "forgot";

const WelcomePage = ({ onSignIn, onSignUp, onResetPassword }: WelcomePageProps) => {
  const [view, setView] = useState<View>("welcome");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const reset = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setResetSent(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const err = await onSignIn(email, password);
    setLoading(false);
    if (err) setError(err.message);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    const err = await onSignUp(email, password);
    setLoading(false);
    if (err) setError(err.message);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const err = await onResetPassword(email);
    setLoading(false);
    if (err) setError(err.message);
    else setResetSent(true);
  };

  if (view === "welcome") {
    return (
      <div className="min-h-screen gradient-page flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="mb-8 animate-float">
            <img src={botNeutralImg} alt="Cerebropeace companion" className="w-28 h-28 mx-auto" />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-3 animate-slide-up">Cerebropeace</h1>
          <p className="text-base text-muted-foreground font-display mb-2 animate-slide-up max-w-xs">
            Your AI emotional wellness companion
          </p>
          <p className="text-sm text-muted-foreground/80 mb-10 animate-slide-up max-w-xs">
            A safe space to talk, feel, and heal. 💜
          </p>
          <button
            onClick={() => { reset(); setView("signup"); }}
            className="w-full max-w-xs px-8 py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-bold text-lg hover:scale-105 transition-all duration-300 shadow-2xl animate-scale-in"
          >
            Get Started
          </button>
          <div className="w-full max-w-xs mt-4 animate-fade-in">
            <GoogleButton label="Continue with Google" />
          </div>
          <button
            onClick={() => { reset(); setView("login"); }}
            className="mt-4 text-sm text-muted-foreground font-display hover:text-foreground transition-colors animate-fade-in"
          >
            Already have an account? <span className="text-primary font-semibold">Sign in</span>
          </button>
        </div>
        <AppFooter />
      </div>
    );
  }

  const isLogin = view === "login";
  const isForgot = view === "forgot";

  return (
    <div className="min-h-screen gradient-page flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <button
          onClick={() => { reset(); setView("welcome"); }}
          className="self-start mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="w-full max-w-sm animate-slide-up">
          <h1 className="text-2xl font-display font-bold text-foreground mb-2 text-center">
            {isForgot ? "Reset Password 🔑" : isLogin ? "Welcome back 💜" : "Create account ✨"}
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            {isForgot
              ? "Enter your email and we'll send a reset link"
              : isLogin
              ? "Sign in to continue your journey"
              : "Start your wellness journey today"}
          </p>

          {resetSent ? (
            <div className="glass-card p-6 text-center animate-scale-in">
              <p className="text-4xl mb-3">📧</p>
              <h2 className="font-display font-bold text-foreground mb-2">Check your email!</h2>
              <p className="text-sm text-muted-foreground">We've sent a password reset link to {email}</p>
              <button
                onClick={() => { reset(); setView("login"); }}
                className="mt-4 text-sm text-primary font-display font-semibold"
              >
                Back to Sign in
              </button>
            </div>
          ) : (
            <form onSubmit={isForgot ? handleForgot : isLogin ? handleLogin : handleSignup} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                required
                autoFocus
              />
              {!isForgot && (
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              )}
              {!isLogin && !isForgot && (
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                  required
                  minLength={6}
                />
              )}

              {error && (
                <p className="text-sm text-destructive text-center animate-fade-in">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold
                  hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
              >
                {loading ? "Please wait..." : isForgot ? "Send Reset Link" : isLogin ? "Sign In" : "Create Account"}
              </button>

              {!isForgot && (
                <>
                  <div className="flex items-center gap-3 py-1">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <GoogleButton label={isLogin ? "Sign in with Google" : "Sign up with Google"} />
                </>
              )}

              {isLogin && (
                <button
                  type="button"
                  onClick={() => { setError(""); setView("forgot"); }}
                  className="w-full text-sm text-muted-foreground font-display hover:text-foreground transition-colors"
                >
                  Forgot password?
                </button>
              )}

              <p className="text-center text-sm text-muted-foreground">
                {isLogin ? "Don't have an account? " : isForgot ? "" : "Already have an account? "}
                {!isForgot && (
                  <button
                    type="button"
                    onClick={() => { reset(); setView(isLogin ? "signup" : "login"); }}
                    className="text-primary font-display font-semibold"
                  >
                    {isLogin ? "Sign up" : "Sign in"}
                  </button>
                )}
              </p>
            </form>
          )}
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default WelcomePage;
