import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Menu, Mic, MicOff, Volume2, VolumeX, Phone } from "lucide-react";
import type { BotType, ChatMessage, ChatSession, UserProfile } from "@/lib/store";
import { useSpeechToText, useTextToSpeech, useCallMode } from "@/hooks/use-speech";
import TypingIndicator from "@/components/TypingIndicator";
import ChatSidebar from "@/components/ChatSidebar";
import BottomNav from "@/components/BottomNav";
import AppFooter from "@/components/AppFooter";
import CallModeOverlay from "@/components/CallModeOverlay";
import botMaleImg from "@/assets/bot-male.png";
import botFemaleImg from "@/assets/bot-female.png";
import botNeutralImg from "@/assets/bot-neutral.png";

const botImages = { male: botMaleImg, female: botFemaleImg, neutral: botNeutralImg };

const BOT_RESPONSES: Record<BotType, string[]> = {
  male: [
    "I hear you, and that's completely valid. Let's think through this together.",
    "You're stronger than you think. I've got your back on this.",
    "That takes courage to share. Let me help you break this down step by step.",
    "I'm here, always. Let's figure out the best path forward together.",
    "You don't have to carry this alone. Talk to me about what's weighing on you.",
  ],
  female: [
    "Oh, I feel that so deeply. Come here, let's talk about it.",
    "You're so brave for opening up like this. I'm so proud of you.",
    "It's okay to feel this way. Your emotions are valid and beautiful.",
    "I'm wrapping you in the biggest virtual hug right now.",
    "You deserve so much love and kindness. Let me be here for you today.",
  ],
  neutral: [
    "Thank you for sharing that with me. Let's explore this together.",
    "I understand. Take a deep breath with me — in... and out.",
    "Your feelings matter. Let's sit with this for a moment.",
    "There's no rush. We can take this at whatever pace feels right.",
    "I'm here to listen, without judgment. What else is on your mind?",
  ],
};

interface ChatPageProps {
  profile: UserProfile;
  selectedBot: BotType;
  sessions: ChatSession[];
  createChat: (bot: BotType) => ChatSession;
  addMessage: (sessionId: string, msg: ChatMessage) => void;
}

const ChatPage = ({ profile, selectedBot, sessions, createChat, addMessage }: ChatPageProps) => {
  const [activeId, setActiveId] = useState<string | null>(sessions[0]?.id ?? null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId);

  // Voice hooks
  const stt = useSpeechToText();
  const tts = useTextToSpeech(selectedBot);

  // Helper to get a random bot response
  const getRandomResponse = useCallback(() => {
    const responses = BOT_RESPONSES[selectedBot];
    return responses[Math.floor(Math.random() * responses.length)];
  }, [selectedBot]);

  // Shared send logic (returns AI response text)
  const sendMessage = useCallback(
    async (text: string): Promise<string> => {
      let sessionId = activeId;
      if (!sessionId) {
        const s = createChat(selectedBot);
        sessionId = s.id;
        setActiveId(s.id);
      }

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        timestamp: new Date(),
      };
      addMessage(sessionId, userMsg);
      setIsTyping(true);

      await new Promise((r) => setTimeout(r, 1200 + Math.random() * 1000));

      const responseText = getRandomResponse();
      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
      };
      addMessage(sessionId, aiMsg);
      setIsTyping(false);

      // Speak if TTS enabled
      tts.speak(responseText);

      return responseText;
    },
    [activeId, selectedBot, createChat, addMessage, getRandomResponse, tts],
  );

  // Call mode
  const callMode = useCallMode(selectedBot, async (text) => {
    const reply = await sendMessage(text);
    return reply;
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [activeSession?.messages.length, isTyping]);

  // When STT transcript finalizes, put it in the input
  useEffect(() => {
    if (stt.transcript) setInput(stt.transcript);
  }, [stt.transcript]);

  const handleNewChat = () => {
    const session = createChat(selectedBot);
    setActiveId(session.id);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    await sendMessage(text);
  };

  const handleMicToggle = () => {
    if (stt.isListening) {
      stt.stop();
    } else {
      stt.start();
    }
  };

  return (
    <div className="h-screen flex gradient-page">
      {/* Call mode overlay */}
      {callMode.active && (
        <CallModeOverlay bot={selectedBot} aiName={profile.aiName} onEnd={callMode.endCall} />
      )}

      <ChatSidebar
        sessions={sessions}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNewChat}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="glass-strong px-4 py-3 flex items-center gap-3 border-b border-white/20">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl hover:bg-primary/10 transition-colors lg:hidden">
            <Menu className="w-5 h-5 text-foreground" />
          </button>
          <img src={botImages[selectedBot]} alt="Bot" className="w-9 h-9 rounded-xl" width={36} height={36} />
          <div className="flex-1">
            <h2 className="font-display font-semibold text-sm text-foreground">{profile.aiName}</h2>
            <p className="text-xs text-calm-green">Online</p>
          </div>

          {/* TTS toggle */}
          {tts.isSupported && (
            <button
              onClick={() => tts.setTtsEnabled(!tts.ttsEnabled)}
              className={`p-2 rounded-xl transition-colors ${tts.ttsEnabled ? "bg-primary/20 text-primary" : "hover:bg-primary/10 text-muted-foreground"}`}
              title={tts.ttsEnabled ? "Voice replies ON" : "Voice replies OFF"}
            >
              {tts.ttsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          )}

          {/* Call mode button */}
          {callMode.isSupported && (
            <button
              onClick={callMode.startCall}
              className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-muted-foreground"
              title="Start voice call"
            >
              <Phone className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-36">
          {!activeSession?.messages.length && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-70">
              <img src={botImages[selectedBot]} alt="Bot" className="w-20 h-20 animate-float" width={80} height={80} />
              <p className="text-sm text-muted-foreground font-display">
                Hey {profile.name}! I'm {profile.aiName}. 💜<br />
                How are you feeling today?
              </p>
            </div>
          )}
          {activeSession?.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-up`}
            >
              <div
                className={`
                  max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === "user"
                    ? "gradient-lavender text-primary-foreground rounded-br-md"
                    : "glass rounded-bl-md text-foreground"
                  }
                `}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="glass rounded-2xl rounded-bl-md">
                <TypingIndicator />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="absolute bottom-16 left-0 right-0 px-4 pb-3 lg:pb-4">
          <div className="glass-strong rounded-2xl flex items-center gap-2 p-2 max-w-2xl mx-auto">
            {/* Mic button */}
            {stt.isSupported && (
              <button
                onClick={handleMicToggle}
                className={`p-2 rounded-xl transition-all ${
                  stt.isListening
                    ? "bg-destructive/20 text-destructive animate-pulse"
                    : "hover:bg-primary/10 text-muted-foreground"
                }`}
                title={stt.isListening ? "Stop listening" : "Voice input"}
              >
                {stt.isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder={stt.isListening ? "Listening..." : "Type your message..."}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none py-2"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="p-2 rounded-xl gradient-lavender text-primary-foreground disabled:opacity-30 transition-all hover:scale-105"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default ChatPage;
