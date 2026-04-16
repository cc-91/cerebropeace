import { useState } from "react";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { lovable } from "@/integrations/lovable/index";
import botNeutralImg from "@/assets/bot-neutral.png";
import AppFooter from "@/components/AppFooter";

interface WelcomePageProps {
  onSignIn: (email: string, password: string) => Promise<any>;
  onSignUp: (email: string, password: string) => Promise<any>;
  onResetPassword: (email: string) => Promise<any>;
}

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
          <button
            onClick={async () => {
              const result = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (result.error) setError(String(result.error));
            }}
            className="mt-4 w-full max-w-xs px-6 py-3.5 rounded-2xl glass font-display font-semibold text-foreground hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3 animate-scale-in"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
          <button
            onClick={() => { reset(); setView("login"); }}
            className="mt-3 text-sm text-muted-foreground font-display hover:text-foreground transition-colors animate-fade-in"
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
                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await lovable.auth.signInWithOAuth("google", {
                        redirect_uri: window.location.origin,
                      });
                      if (result.error) setError(String(result.error));
                    }}
                    className="w-full px-6 py-3.5 rounded-2xl glass font-display font-semibold text-foreground hover:scale-105 transition-all flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    Continue with Google
                  </button>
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
