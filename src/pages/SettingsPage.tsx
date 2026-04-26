import { useState } from "react";
import {
  User,
  Bell,
  LogOut,
  Trash2,
  Mail,
  ChevronRight,
  Save,
  ArrowLeft,
  Shield,
  Send,
  CheckCircle,
  Instagram,
} from "lucide-react";
import type { UserProfile } from "@/lib/store";
import { getAvatarSrc } from "@/lib/avatars";
import AvatarPicker from "@/components/AvatarPicker";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";

interface SettingsPageProps {
  profile: UserProfile;
  saveProfile: (p: UserProfile) => void;
  logout: () => void;
  deleteAccount: () => void;
}

type SettingsView = "main" | "edit-profile" | "notifications" | "contact";

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "India", "Germany",
  "France", "Japan", "Brazil", "Mexico", "South Korea", "Nigeria", "Kenya",
  "Philippines", "Indonesia", "Pakistan", "Bangladesh", "Other",
];

const SettingsPage = ({ profile, saveProfile, logout, deleteAccount }: SettingsPageProps) => {
  const [view, setView] = useState<SettingsView>("main");
  const [editForm, setEditForm] = useState<UserProfile>({ ...profile });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    moodTracking: true,
    goalReminders: true,
    weeklyReport: false,
    affirmations: true,
  });
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSent, setContactSent] = useState(false);

  const handleSaveProfile = () => {
    if (editForm.name.trim()) {
      // gender + aiName are locked from onboarding, preserve originals
      saveProfile({ ...editForm, aiName: profile.aiName, gender: profile.gender });
      setView("main");
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactSent(true);
    setTimeout(() => {
      setContactSent(false);
      setContactForm({ name: "", email: "", message: "" });
      setView("main");
    }, 3000);
  };

  if (view === "edit-profile") {
    return (
      <div className="min-h-screen gradient-page pb-20">
        <div className="px-6 pt-12 max-w-lg mx-auto">
          <button onClick={() => setView("main")} className="flex items-center gap-2 text-muted-foreground mb-6 hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-2xl font-display font-bold text-foreground mb-6 animate-slide-up">Edit Profile ✏️</h1>
          <div className="space-y-4 animate-slide-up">
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-2 block">Profile Avatar</label>
              <AvatarPicker
                value={editForm.avatarId}
                onChange={(id) => setEditForm(f => ({ ...f, avatarId: id }))}
                compact
              />
            </div>
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-1 block">Your Name</label>
              <input value={editForm.name} onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))}
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm" />
            </div>
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-1 block flex items-center gap-1">
                AI Companion Name <span className="text-[10px] opacity-70">(locked)</span>
              </label>
              <input value={profile.aiName} disabled readOnly
                className="w-full p-4 rounded-2xl glass text-muted-foreground placeholder:text-muted-foreground focus:outline-none transition-all text-sm cursor-not-allowed opacity-70" />
              <p className="text-[11px] text-muted-foreground mt-1">Set during onboarding and can't be changed.</p>
            </div>
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-1 block flex items-center gap-1">
                Gender <span className="text-[10px] opacity-70">(locked)</span>
              </label>
              <div className="flex gap-2">
                {["Male", "Female", "Non-binary"].map(g => (
                  <button key={g} disabled
                    className={`flex-1 p-3 rounded-xl text-sm font-display transition-all cursor-not-allowed ${profile.gender === g ? "glass-strong ring-2 ring-primary/40 font-semibold" : "glass opacity-50"}`}>
                    {g}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Set during onboarding and can't be changed.</p>
            </div>
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-1 block">Age</label>
              <input type="number" value={editForm.age} onChange={(e) => setEditForm(f => ({ ...f, age: e.target.value }))}
                min="13" max="100"
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm" />
            </div>
            <div>
              <label className="text-xs font-display font-medium text-muted-foreground mb-1 block">Country</label>
              <select value={editForm.country} onChange={(e) => setEditForm(f => ({ ...f, country: e.target.value }))}
                className="w-full p-4 rounded-2xl glass text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm appearance-none">
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button onClick={handleSaveProfile}
              className="w-full py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-[1.02] transition-all shadow-lg flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>
        <AppFooter />
        <BottomNav />
      </div>
    );
  }

  if (view === "notifications") {
    const toggles = [
      { key: "dailyReminder", label: "Daily check-in reminder", desc: "Get reminded to chat with your companion" },
      { key: "moodTracking", label: "Mood tracking reminders", desc: "Remember to log how you're feeling" },
      { key: "goalReminders", label: "Goal tracking alerts", desc: "Stay on track with your wellness goals" },
      { key: "weeklyReport", label: "Weekly wellness report", desc: "Receive a summary of your week" },
      { key: "affirmations", label: "Daily affirmations", desc: "Start your day with positive vibes" },
    ] as const;

    return (
      <div className="min-h-screen gradient-page pb-20">
        <div className="px-6 pt-12 max-w-lg mx-auto">
          <button onClick={() => setView("main")} className="flex items-center gap-2 text-muted-foreground mb-6 hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-2xl font-display font-bold text-foreground mb-6 animate-slide-up">Notifications 🔔</h1>
          <div className="space-y-3 animate-slide-up">
            {toggles.map(({ key, label, desc }) => (
              <div key={key} className="glass-card p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-display font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <button
                  onClick={() => setNotifications(n => ({ ...n, [key]: !n[key as keyof typeof n] }))}
                  className={`w-12 h-7 rounded-full transition-all duration-300 relative ${notifications[key as keyof typeof notifications] ? "bg-primary" : "bg-border"}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-md absolute top-1 transition-all duration-300 ${notifications[key as keyof typeof notifications] ? "left-6" : "left-1"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <AppFooter />
        <BottomNav />
      </div>
    );
  }

  if (view === "contact") {
    return (
      <div className="min-h-screen gradient-page pb-20">
        <div className="px-6 pt-12 max-w-lg mx-auto">
          <button onClick={() => setView("main")} className="flex items-center gap-2 text-muted-foreground mb-6 hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">Get in touch 📩</h1>
          <p className="text-sm text-muted-foreground mb-6 animate-slide-up">We're here to help. Send us a message anytime.</p>
          {contactSent ? (
            <div className="glass-card p-8 text-center animate-scale-in">
              <CheckCircle className="w-12 h-12 text-calm-green mx-auto mb-4" />
              <h2 className="font-display font-bold text-foreground mb-2">Message sent! 💜</h2>
              <p className="text-sm text-muted-foreground">We'll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4 animate-slide-up">
              <input value={contactForm.name} onChange={(e) => setContactForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm" required />
              <input type="email" value={contactForm.email} onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
                placeholder="Your email"
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm" required />
              <textarea value={contactForm.message} onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))}
                placeholder="Your query or concern"
                className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none h-32 text-sm" required />
              <button type="submit"
                className="w-full py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-[1.02] transition-all shadow-lg flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Send message
              </button>
            </form>
          )}
        </div>
        <AppFooter />
        <BottomNav />
      </div>
    );
  }

  // Main settings view
  const menuItems = [
    { icon: User, label: "Edit Profile", desc: "Update your personal info", action: () => setView("edit-profile") },
    { icon: Bell, label: "Notifications", desc: "Reminders & goal alerts", action: () => setView("notifications") },
    { icon: Mail, label: "Contact Us", desc: "Send us a query or concern", action: () => setView("contact") },
  ];

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">Settings ⚙️</h1>
        <p className="text-sm text-muted-foreground mb-8 animate-slide-up">Manage your account & preferences</p>

        {/* Profile summary */}
        <div className="glass-card p-5 mb-6 animate-slide-up">
          <div className="flex items-center gap-4">
            <img
              src={getAvatarSrc(profile.avatarId)}
              alt="Your avatar"
              loading="lazy"
              width={56}
              height={56}
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/30 shadow-sm"
            />
            <div>
              <h2 className="font-display font-bold text-foreground">{profile.name}</h2>
              <p className="text-xs text-muted-foreground">{profile.gender} · {profile.age}y · {profile.country}</p>
            </div>
          </div>
        </div>

        {/* Menu items */}
        <div className="space-y-3 mb-8 animate-slide-up">
          {menuItems.map(({ icon: Icon, label, desc, action }) => (
            <button key={label} onClick={action}
              className="w-full glass-card p-4 flex items-center gap-4 text-left hover:scale-[1.02] transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground text-sm">{label}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}

          {/* Instagram — real anchor for reliable redirect on all devices */}
          <a
            href="https://instagram.com/cerebropeace"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:scale-[1.02] transition-all duration-300 no-underline"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-400/30 via-fuchsia-400/30 to-amber-300/30 flex items-center justify-center shrink-0">
              <Instagram className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-foreground text-sm">Follow on Instagram</h3>
              <p className="text-xs text-muted-foreground">@cerebropeace — updates & info</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </a>
        </div>

        {/* Danger zone */}
        <div className="space-y-3 animate-slide-up">
          <button onClick={() => setShowLogoutConfirm(true)}
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:scale-[1.02] transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-foreground text-sm">Log Out</h3>
              <p className="text-xs text-muted-foreground">Sign out of your account</p>
            </div>
          </button>

          <button onClick={() => setShowDeleteConfirm(true)}
            className="w-full glass-card p-4 flex items-center gap-4 text-left hover:scale-[1.02] transition-all duration-300 border border-destructive/20">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5 text-destructive" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-destructive text-sm">Delete Account</h3>
              <p className="text-xs text-muted-foreground">Permanently remove all data</p>
            </div>
          </button>
        </div>
      </div>

      {/* Logout confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/30 backdrop-blur-sm animate-fade-in">
          <div className="glass-strong rounded-3xl p-6 max-w-sm w-full animate-scale-in">
            <div className="text-center mb-6">
              <LogOut className="w-10 h-10 text-primary mx-auto mb-3" />
              <h2 className="font-display font-bold text-foreground text-lg">Log out?</h2>
              <p className="text-sm text-muted-foreground mt-1">You can always log back in later.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 rounded-2xl glass font-display font-medium text-muted-foreground hover:scale-105 transition-all">Cancel</button>
              <button onClick={logout}
                className="flex-1 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg">Log Out</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/30 backdrop-blur-sm animate-fade-in">
          <div className="glass-strong rounded-3xl p-6 max-w-sm w-full animate-scale-in">
            <div className="text-center mb-6">
              <Shield className="w-10 h-10 text-destructive mx-auto mb-3" />
              <h2 className="font-display font-bold text-foreground text-lg">Delete account?</h2>
              <p className="text-sm text-muted-foreground mt-1">This will permanently delete all your conversations, mood logs, and profile data. This action cannot be undone.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-2xl glass font-display font-medium text-muted-foreground hover:scale-105 transition-all">Cancel</button>
              <button onClick={deleteAccount}
                className="flex-1 py-3 rounded-2xl bg-destructive text-destructive-foreground font-display font-semibold hover:scale-105 transition-all shadow-lg">Delete</button>
            </div>
          </div>
        </div>
      )}

      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default SettingsPage;
