import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, LogOut, Trash2, Bot, Shield, Moon, Bell, ChevronRight, Save, X } from "lucide-react";
import type { UserProfile, BotType } from "@/lib/store";
import BottomNav from "@/components/BottomNav";

interface SettingsPageProps {
  profile: UserProfile;
  onSaveProfile: (p: UserProfile) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  selectedBot: BotType;
}

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "India", "Germany",
  "France", "Japan", "Brazil", "Mexico", "South Korea", "Nigeria", "Kenya",
  "Philippines", "Indonesia", "Pakistan", "Bangladesh", "Other",
];

const SettingsPage = ({ profile, onSaveProfile, onLogout, onDeleteAccount, selectedBot }: SettingsPageProps) => {
  const navigate = useNavigate();
  const [editingProfile, setEditingProfile] = useState(false);
  const [form, setForm] = useState<UserProfile>({ ...profile });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSave = () => {
    if (form.name.trim() && form.aiName.trim()) {
      onSaveProfile(form);
      setEditingProfile(false);
    }
  };

  const botLabels: Record<BotType, string> = {
    male: "Male — Protector 💙",
    female: "Female — Comforter 🩷",
    neutral: "Neutral — Guide 🤍",
  };

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 pb-6 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-2xl glass-card flex items-center justify-center">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-display font-bold text-foreground">Settings</h1>
        </div>

        {/* Profile Section */}
        <div className="glass-card p-5 mb-4 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl gradient-lavender flex items-center justify-center">
                <User className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-foreground">{profile.name}</h2>
                <p className="text-xs text-muted-foreground">{profile.age} • {profile.gender} • {profile.country}</p>
              </div>
            </div>
            <button
              onClick={() => { setEditingProfile(!editingProfile); setForm({ ...profile }); }}
              className="text-xs font-display font-medium text-primary px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
            >
              {editingProfile ? "Cancel" : "Edit"}
            </button>
          </div>

          {editingProfile && (
            <div className="space-y-3 pt-3 border-t border-border animate-fade-in">
              <div>
                <label className="text-xs text-muted-foreground font-display mb-1 block">Your Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-background/60 rounded-xl px-4 py-2.5 text-sm text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-display mb-1 block">AI Companion Name</label>
                <input
                  value={form.aiName}
                  onChange={(e) => setForm({ ...form, aiName: e.target.value })}
                  className="w-full bg-background/60 rounded-xl px-4 py-2.5 text-sm text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-display mb-1 block">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full bg-background/60 rounded-xl px-4 py-2.5 text-sm text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-display mb-1 block">Age</label>
                <input
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full bg-background/60 rounded-xl px-4 py-2.5 text-sm text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-display mb-1 block">Country</label>
                <select
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full bg-background/60 rounded-xl px-4 py-2.5 text-sm text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">Select</option>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button
                onClick={handleSave}
                className="w-full gradient-lavender text-primary-foreground font-display font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Settings Items */}
        <div className="space-y-2 animate-slide-up">
          {/* Change Bot */}
          <button
            onClick={() => navigate("/bot-select")}
            className="w-full glass-card p-4 flex items-center justify-between hover:scale-[1.01] transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/30 flex items-center justify-center">
                <Bot className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-display font-semibold text-foreground">AI Personality</p>
                <p className="text-xs text-muted-foreground">{botLabels[selectedBot]}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>

          {/* Privacy */}
          <div className="glass-card p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-display font-semibold text-foreground">Privacy & Security</p>
                <p className="text-xs text-muted-foreground">Your data stays on your device</p>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="glass-card p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-display font-semibold text-foreground">Notifications</p>
                <p className="text-xs text-muted-foreground">Reminders & check-ins</p>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="mt-8 space-y-2 animate-slide-up">
          <p className="text-xs text-muted-foreground font-display px-1 mb-2">Account</p>

          {/* Logout */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full glass-card p-4 flex items-center gap-3 hover:scale-[1.01] transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-display font-semibold text-foreground">Log Out</p>
          </button>

          {/* Delete Account */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full glass-card p-4 flex items-center gap-3 border border-destructive/20 hover:scale-[1.01] transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-destructive" />
            </div>
            <div className="text-left">
              <p className="text-sm font-display font-semibold text-destructive">Delete Account</p>
              <p className="text-xs text-muted-foreground">This will erase all your data</p>
            </div>
          </button>
        </div>

        {/* App version */}
        <p className="text-center text-xs text-muted-foreground mt-8 font-display">Cerebropeace v1.0.0</p>
      </div>

      {/* Logout Confirm */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="glass-card p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display font-bold text-foreground text-lg">Log out?</h3>
            <p className="text-sm text-muted-foreground">You'll need to set up your profile again next time.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-display font-medium text-foreground">Cancel</button>
              <button onClick={onLogout} className="flex-1 py-2.5 rounded-xl gradient-lavender text-primary-foreground text-sm font-display font-semibold">Log Out</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="glass-card p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display font-bold text-destructive text-lg">Delete everything?</h3>
            <p className="text-sm text-muted-foreground">This will permanently erase all your conversations, mood logs, and profile data. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-display font-medium text-foreground">Cancel</button>
              <button onClick={onDeleteAccount} className="flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-display font-semibold">Delete</button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default SettingsPage;
