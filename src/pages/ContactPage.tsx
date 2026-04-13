import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";

const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({ name: "", email: "", message: "" });
    }, 3000);
  };

  return (
    <div className="min-h-screen gradient-page pb-20">
      <div className="px-6 pt-12 max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2 animate-slide-up">
          Get in touch 📩
        </h1>
        <p className="text-sm text-muted-foreground mb-8 animate-slide-up">
          We're here to help. Send us a message anytime.
        </p>

        {sent ? (
          <div className="glass-card p-8 text-center animate-scale-in">
            <CheckCircle className="w-12 h-12 text-calm-green mx-auto mb-4" />
            <h2 className="font-display font-bold text-foreground mb-2">Message sent! 💜</h2>
            <p className="text-sm text-muted-foreground">We'll get back to you soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up">
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Your name"
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm"
              required
            />
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="Your email"
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm"
              required
            />
            <textarea
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Your message"
              className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none h-32 text-sm"
              required
            />
            <button
              type="submit"
              className="w-full py-4 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold hover:scale-[1.02] transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send message
            </button>
          </form>
        )}
      </div>
      <AppFooter />
      <BottomNav />
    </div>
  );
};

export default ContactPage;
