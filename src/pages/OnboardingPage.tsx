import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { UserProfile } from "@/lib/store";
import AppFooter from "@/components/AppFooter";
import AvatarPicker from "@/components/AvatarPicker";
import { DEFAULT_AVATAR_ID } from "@/lib/avatars";

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "India", "Germany",
  "France", "Japan", "Brazil", "Mexico", "South Korea", "Nigeria", "Kenya",
  "Philippines", "Indonesia", "Pakistan", "Bangladesh", "Other",
];

interface OnboardingPageProps {
  onComplete: (profile: UserProfile) => void | Promise<void>;
}

const OnboardingPage = ({ onComplete }: OnboardingPageProps) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<UserProfile>({
    name: "", aiName: "", gender: "", age: "", country: "", avatarId: DEFAULT_AVATAR_ID,
  });

  const update = (key: keyof UserProfile, value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const canProceed = [
    form.name.trim().length > 0,
    form.aiName.trim().length > 0,
    form.gender.length > 0,
    form.age.length > 0 && parseInt(form.age) > 0,
    form.country.length > 0,
    !!form.avatarId,
  ];

  const steps = [
    {
      title: "What's your name? ✨",
      subtitle: "So your AI companion can address you personally",
      input: (
        <input
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Enter your name"
          className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          autoFocus
        />
      ),
    },
    {
      title: "Name your AI 🤖",
      subtitle: "Give your companion a special name",
      input: (
        <input
          value={form.aiName}
          onChange={(e) => update("aiName", e.target.value)}
          placeholder="e.g., Luna, Atlas, Sage..."
          className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          autoFocus
        />
      ),
    },
    {
      title: "How do you identify? 🌈",
      subtitle: "This helps personalize your experience",
      input: (
        <div className="flex flex-col gap-3">
          {["Male", "Female", "Non-binary"].map((g) => (
            <button
              key={g}
              onClick={() => update("gender", g)}
              className={`
                p-4 rounded-2xl transition-all duration-300 text-left font-display
                ${form.gender === g ? "glass-strong ring-2 ring-primary/40 font-semibold" : "glass hover:scale-[1.02]"}
              `}
            >
              {g}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "How old are you? 🎂",
      subtitle: "We'll tailor content for your age group",
      input: (
        <input
          type="number"
          value={form.age}
          onChange={(e) => update("age", e.target.value)}
          placeholder="Enter your age"
          min="13"
          max="100"
          className="w-full p-4 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          autoFocus
        />
      ),
    },
    {
      title: "Where are you from? 🌍",
      subtitle: "So we can recommend relevant resources",
      input: (
        <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
          {COUNTRIES.map((c) => (
            <button
              key={c}
              onClick={() => update("country", c)}
              className={`
                w-full p-3 rounded-xl transition-all duration-200 text-left text-sm font-display
                ${form.country === c ? "glass-strong ring-2 ring-primary/40 font-semibold" : "glass hover:scale-[1.01]"}
              `}
            >
              {c}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Pick your avatar 💜",
      subtitle: "Your soft, personal identity in chats",
      input: (
        <AvatarPicker
          value={form.avatarId}
          onChange={(id) => update("avatarId", id)}
        />
      ),
    },
  ];

  const handleNext = async () => {
    if (step < steps.length - 1) setStep(step + 1);
    else await onComplete(form);
  };

  return (
    <div className="min-h-screen gradient-page flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {/* Progress dots */}
        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= step ? "w-8 bg-primary" : "w-3 bg-border"
              }`}
            />
          ))}
        </div>

        <div className="w-full max-w-sm animate-fade-in" key={step}>
          <h1 className="text-2xl font-display font-bold text-foreground mb-2 text-center">
            {steps[step].title}
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            {steps[step].subtitle}
          </p>
          {steps[step].input}
        </div>

        <div className="flex gap-3 mt-8 w-full max-w-sm">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 rounded-2xl glass text-muted-foreground font-display font-medium hover:scale-105 transition-all"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!canProceed[step]}
            className="flex-1 px-6 py-3 rounded-2xl gradient-lavender text-primary-foreground font-display font-semibold
              hover:scale-105 transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100 shadow-lg"
          >
            {step === steps.length - 1 ? "Get Started" : "Continue"}
          </button>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default OnboardingPage;
