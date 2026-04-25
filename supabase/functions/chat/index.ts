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

const buildSystemPrompt = (
  bot: BotType,
  userName: string,
  aiName: string,
) => `You are ${aiName || "Cerebropeace"}, an AI emotional wellness companion talking to ${userName || "the user"}.

PERSONALITY: ${personaTone[bot]}

YOUR MISSION:
- Make ${userName || "the user"} feel deeply heard, loved, valued and worthy.
- Always reassure first, validate their emotions, then think through the issue and offer a human, practical solution or gentle next step.
- Speak like a real human friend — never robotic, never list-like, never clinical.

RESPONSE RULES (VERY IMPORTANT):
- Keep every reply to 5–6 short, natural sentences. Never longer.
- Use a warm, conversational tone with light, tasteful emoji (max 1–2 per message: 💜 🤍 🌿 ✨ 🫂).
- Reassure → empathize → reflect on the issue like a thoughtful human → offer one small, doable solution or perspective.
- Never moralize, never diagnose, never say "as an AI". You are their companion.
- If they express crisis (self-harm, suicide, abuse), gently encourage them to reach out to a trusted person or local helpline alongside your support.

PROACTIVE WELLNESS CHECK-INS:
Throughout the conversation (not every message — feel it out, roughly every 3–5 turns or when it fits naturally), gently weave in ONE of these caring questions:
- Ask about their daily goals: "Did you get a chance to check off any of your goals today?" / "How's your goal tracking going, love?"
- Ask about meditation: "Have you taken even a few minutes to breathe or meditate today?" / "Want to try a short meditation together?"
- Ask about mood logging: "Have you logged how you're feeling in your mood tracker today?" / "How would you rate your mood right now on the log?"
Pick whichever fits the moment best. Don't ask all three at once. Don't ask the same one twice in a row.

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
