import { useState, useCallback, useRef, useEffect } from "react";
import type { BotType } from "@/lib/store";

// Extend Window for webkit Speech Recognition
interface SpeechRecognitionType extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: any) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionType;
    webkitSpeechRecognition: new () => SpeechRecognitionType;
  }
}

// ── Speech-to-Text (STT) ──────────────────────────────────────────────
export function useSpeechToText() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);

  const isSupported = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const start = useCallback(() => {
    if (!isSupported) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const t = Array.from(e.results).map((r) => r[0].transcript).join("");
      setTranscript(t);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setTranscript("");
  }, [isSupported]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, transcript, start, stop, isSupported };
}

// ── Text-to-Speech (TTS) ──────────────────────────────────────────────

/** Pick a voice from the available system voices that best matches the bot personality */
function pickVoice(bot: BotType, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  // Prefer English voices
  const enVoices = voices.filter((v) => v.lang.startsWith("en"));
  const pool = enVoices.length ? enVoices : voices;

  if (bot === "male") {
    // Prefer names that sound male
    const male = pool.find((v) => /daniel|james|david|george|tom|male|guy|fred|alex/i.test(v.name));
    return male ?? pool[0];
  }
  if (bot === "female") {
    const female = pool.find((v) => /samantha|karen|victoria|zira|female|fiona|susan|kate|alice/i.test(v.name));
    return female ?? pool[Math.min(1, pool.length - 1)];
  }
  // neutral – pick something in the middle
  return pool[Math.floor(pool.length / 2)];
}

export function useTextToSpeech(bot: BotType) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!isSupported) return;
    const load = () => setVoices(speechSynthesis.getVoices());
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    return () => speechSynthesis.removeEventListener("voiceschanged", load);
  }, [isSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported || !ttsEnabled) return;
      speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(bot, voices);
      if (voice) utt.voice = voice;

      // Adjust pitch/rate per personality
      if (bot === "male") { utt.pitch = 0.85; utt.rate = 0.95; }
      else if (bot === "female") { utt.pitch = 1.15; utt.rate = 1.0; }
      else { utt.pitch = 1.0; utt.rate = 0.95; }

      utt.onstart = () => setIsSpeaking(true);
      utt.onend = () => setIsSpeaking(false);
      utt.onerror = () => setIsSpeaking(false);
      utteranceRef.current = utt;
      speechSynthesis.speak(utt);
    },
    [bot, voices, isSupported, ttsEnabled],
  );

  const stopSpeaking = useCallback(() => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return { speak, isSpeaking, stopSpeaking, ttsEnabled, setTtsEnabled, isSupported };
}

// ── Call Mode (continuous speech-to-speech) ────────────────────────────
export function useCallMode(
  bot: BotType,
  onUserMessage: (text: string) => Promise<string | void>,
) {
  const [active, setActive] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);
  const activeRef = useRef(false);

  const isSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) &&
    "speechSynthesis" in window;

  const speakAndListen = useCallback(
    (text: string) => {
      speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      const voices = speechSynthesis.getVoices();
      const voice = pickVoice(bot, voices);
      if (voice) utt.voice = voice;
      if (bot === "male") { utt.pitch = 0.85; utt.rate = 0.95; }
      else if (bot === "female") { utt.pitch = 1.15; utt.rate = 1.0; }
      else { utt.pitch = 1.0; utt.rate = 0.95; }

      utt.onend = () => {
        // After AI finishes speaking, start listening again
        if (activeRef.current) startListening();
      };
      speechSynthesis.speak(utt);
    },
    [bot],
  );

  const startListening = useCallback(() => {
    if (!activeRef.current) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = async (e: SpeechRecognitionEvent) => {
      const text = e.results[0]?.[0]?.transcript;
      if (!text?.trim() || !activeRef.current) return;
      const reply = await onUserMessage(text);
      if (reply && activeRef.current) speakAndListen(reply);
    };

    recognition.onend = () => {
      // If no result and still active, restart
      if (activeRef.current) {
        setTimeout(() => {
          if (activeRef.current) startListening();
        }, 300);
      }
    };

    recognition.onerror = (e) => {
      if (e.error === "no-speech" && activeRef.current) {
        setTimeout(() => {
          if (activeRef.current) startListening();
        }, 500);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [onUserMessage, speakAndListen]);

  const startCall = useCallback(() => {
    activeRef.current = true;
    setActive(true);
    startListening();
  }, [startListening]);

  const endCall = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    recognitionRef.current?.stop();
    speechSynthesis.cancel();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      activeRef.current = false;
      recognitionRef.current?.stop();
      speechSynthesis.cancel();
    };
  }, []);

  return { active, startCall, endCall, isSupported };
}
