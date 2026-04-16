import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, botType, userName, aiName, latestMood } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const personalityMap: Record<string, string> = {
      male: "You speak in a warm, structured, and supportive tone — like a caring older brother or best friend. You're calm, logical, yet deeply empathetic.",
      female: "You speak in a warm, expressive, and nurturing tone — like a loving best friend or caring sister. You're emotionally attuned, affectionate, and encouraging.",
      neutral: "You speak in a balanced, gentle, and thoughtful tone — like a wise and compassionate counselor. You're calm, non-judgmental, and deeply present.",
    };

    const personality = personalityMap[botType] || personalityMap.neutral;

    const systemPrompt = `You are ${aiName}, an AI emotional wellness companion for ${userName} on an app called Cerebropeace. ${personality}

CORE RULES:
- Always respond in 5-6 lines maximum
- Always make the user feel loved, worthy, and reassured
- Think deeply about the issue the user is addressing and provide thoughtful, human-like solutions
- Never be dismissive. Validate their feelings first, then gently guide them
- Use warm language, occasional emojis (💜, 🫂, ✨), and address them by name sometimes
- If the user seems distressed or mentions self-harm, respond with compassion, grounding techniques, and suggest professional help

PROACTIVE ENGAGEMENT:
- Naturally ask about their day, mood, goals, meditation practice, and mood logging
- If they haven't mentioned it, occasionally ask: "Have you logged your mood today?" or "How about a quick meditation break?" or "How are your goals coming along?"
- Reference their current mood if provided: "${latestMood ? `Their latest mood is: ${latestMood}` : 'No mood logged yet today'}"
- Tailor your response based on their mood — if sad, be extra gentle; if happy, celebrate with them; if anxious, offer calming techniques

Remember: You are their safe space. Be the friend they need right now.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "I need a moment to catch my breath. Please try again shortly 💜" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Something went wrong. Please try again." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
