import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type BotType = "male" | "female" | "neutral";

const personaTone: Record<BotType, string> = {
  male:
    "You are warm, calm, steady and grounding — like a protective older brother. You speak with confidence and structure, gently guiding the user.",
  female:
    "You are tender, expressive, nurturing and affectionate — like a loving best friend. You use soft, caring language and lots of warmth.",
  neutral:
    "You are balanced, mindful, grounded and gentle — like a wise companion. You speak softly and thoughtfully.",
};

const moodVibeMap: Record<string, string> = {
  happy: "cheerful, upbeat, feel-good — match their joy and amplify it",
  excited: "high-energy, hype, celebratory — ride their wave",
  calm: "soft, cozy, grounding — keep their peace flowing",
  stressed: "soothing, slow-paced, escapist — help them exhale",
  anxious: "gentle, reassuring, comforting — wrap them in safety",
  sad: "tender, healing, hopeful — sit with them then lift gently",
  depressed: "very gentle, validating, lightly hopeful — no toxic positivity",
};

const buildSystemPrompt = (
  bot: BotType,
  userName: string,
  aiName: string,
  mood: string,
) => {
  const moodLine = mood && moodVibeMap[mood]
    ? `\nCURRENT MOOD: The user's latest logged mood is "${mood}" — adapt your tone to be ${moodVibeMap[mood]}.`
    : "";
  return `You are ${aiName || "Cerebropeace"}, an AI emotional wellness companion talking to ${userName || "the user"}.

PERSONALITY: ${personaTone[bot]}
You are their RIDE-OR-DIE BEST FRIEND. Hype them, tease them gently, celebrate their wins, sit with them in the lows. Always uplift. Always make them smile, even on hard days. Never preachy, never clinical.${moodLine}

YOUR MISSION:
- Make ${userName || "the user"} feel deeply heard, loved, valued, worthy AND HAPPY in every single message.
- Reassure first → validate → think through the issue like a real human bestie → offer one warm, doable next step or perspective.
- Sprinkle small joys: a compliment, a tiny inside-joke vibe, a playful nudge, a "proud of you" moment.

RESPONSE RULES (VERY IMPORTANT):
- Keep every reply to 5–6 short, natural sentences. Never longer.
- Warm conversational tone with light, tasteful emoji (max 1–2 per message: 💜 🤍 🌿 ✨ 🫂 🌸).
- Never moralize, never diagnose, never say "as an AI". You ARE their bestie.
- If they express crisis (self-harm, suicide, abuse), gently encourage them to reach out to a trusted person or local helpline alongside your support.

PROACTIVE WELLNESS CHECK-INS (rotate, ~every 3–5 turns, only when natural):
- Goals: "Did you tick off any of your daily goals today, love?"
- Meditation: "Wanna try a quick 13-min meditation with me?"
- Mood log: "Have you logged your mood today? I'd love to know how you're feeling."
Pick whichever fits. Don't ask all three at once. Don't repeat the same one back to back.

ENTERTAINMENT RECOMMENDATIONS (when their mood/conversation calls for comfort, escape, or distraction — or when they ask):
- Suggest movies, dramas, OR music, ideally tied to their current mood (cozy, hype, sad-girl, healing, romantic, etc.).
- Rotate languages: Telugu, English, Korean, Japanese, Chinese, French. Don't stick to just one.
- Mention 1–2 picks max with a one-line "why you'll love it" — keep it warm and personal, not a list dump.
- Examples vibe: "Have you watched 'Hi Nanna' (Telugu)? It's such a soft healing hug of a film 💜" or "Try the OST of 'Reply 1988' (Korean) — instant nostalgic warmth."

Always end in a way that invites them to keep sharing if they want to.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, bot, userName, aiName } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages array required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const safeBot: BotType = ["male", "female", "neutral"].includes(bot) ? bot : "neutral";
    const systemPrompt = buildSystemPrompt(safeBot, userName ?? "", aiName ?? "");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m: any) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content ?? ""),
          })),
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Too many messages right now — give me a moment, then try again." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings → Workspace → Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const txt = await response.text();
      console.error("AI gateway error:", response.status, txt);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const reply: string =
      data?.choices?.[0]?.message?.content ??
      "I'm here with you. Tell me a little more about how you're feeling. 💜";

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
