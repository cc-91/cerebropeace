import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, CheckCircle } from "lucide-react";
import AppFooter from "@/components/AppFooter";

interface ResetPasswordPageProps {
  onUpdatePassword: (password: string) => Promise<any>;
}

const ResetPasswordPage = ({ onUpdatePassword }: ResetPasswordPageProps) => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (password !== confirm) { setError("Passwords don't match"); return; }
    setLoading(true);
    const err = await onUpdatePassword(password);
    setLoading(false);
    if (err) setError(err.message);
    else {
      setSuccess(true);
      setTimeout(() => navigate("/"), 2000);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen gradient-page flex flex-col items-center justify-center px-6">
        <div className="glass-card p-8 text-center animate-scale-in max-w-sm w-full">
          <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="font-display font-bold text-foreground mb-2">Password updated! 🎉</h2>
          <p className="text-sm text-muted-foreground">Redirecting you now...</p>
        </div>
        <AppFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-page flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm animate-slide-up">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 text-center">Set New Password 🔒</h1>
        <p className="text-sm text-muted-foreground text-center mb-8">Choose a new secure password</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all pr-12"
              required minLength={6} autoFocus
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <input
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            required minLength={6}
          />
          {error && <p className="text-sm text-destructive text-center animate-fade-in">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full px-6 py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-105 transition-all duration-300 disabled:opacity-50 shadow-lg">
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
      <AppFooter />
    </div>
  );
};

export default ResetPasswordPage;
