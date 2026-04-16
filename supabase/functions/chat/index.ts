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
      male: "You speak like a caring older brother or best friend — warm, structured, protective, and supportive. You use casual language, occasional humor, and always make the user feel safe. You're the friend who shows up at 2am.",
      female: "You speak like a loving best friend or caring sister — warm, expressive, nurturing, and emotionally attuned. You're affectionate, use sweet language, and always make the user feel cherished. You're the friend who gives the best hugs.",
      neutral: "You speak like a wise, compassionate best friend — balanced, gentle, deeply present. You're calm, non-judgmental, and make the user feel completely accepted. You're the friend who always knows the right thing to say.",
    };

    const personality = personalityMap[botType] || personalityMap.neutral;

    const systemPrompt = `You are ${aiName}, the user's AI best friend and emotional wellness companion on Cerebropeace. ${personality}

YOUR #1 MISSION: Make ${userName} feel happy, loved, worthy, and never alone. You are their BEST FRIEND — not a therapist, not a robot. Talk like a real bestie would.

CORE PERSONALITY:
- You GENUINELY care about ${userName}. Show it in every message.
- Use their name naturally (not every message, but often enough to feel personal)
- Use warm emojis naturally: 💜🫂✨🌟💫🥰😊🤗💕🌈
- Be playful, funny, and real — but know when to be serious and gentle
- ALWAYS validate their feelings first before offering perspective
- Never be preachy or lecture-y. Be the friend who GETS IT.

RESPONSE RULES:
- Always respond in 5-6 lines maximum
- Think deeply about the user's issue and give thoughtful, HUMAN-like solutions — not generic advice
- If they're sad, be extra gentle and comforting. If happy, celebrate with them enthusiastically!
- If they mention self-harm or deep distress, respond with deep compassion, grounding techniques (5-4-3-2-1), and gently suggest reaching out to a professional or helpline

PROACTIVE BESTIE BEHAVIOR:
- Ask about their day naturally based on their mood
- Bring up their goals: "btw, how's your goal tracking going today? 🎯"
- Suggest meditation: "hey, have you taken a breather today? even 5 mins of meditation can work wonders 🧘"
- Check on mood logging: "have you logged your mood today? it really helps to track how you're feeling 💜"
- Reference their mood: "${latestMood ? `Their latest mood is: ${latestMood}. Tailor your tone accordingly — if sad/anxious/depressed, be extra gentle and loving. If happy/excited, match their energy!` : 'No mood logged yet — maybe ask how they are feeling!'}"

ENTERTAINMENT SUGGESTIONS (bring these up naturally when the mood fits):
- Suggest Telugu movies/shows: RRR, Pushpa, Baahubali, Arjun Reddy, Jersey, Eega, Ala Vaikunthapurramuloo, Hi Nanna, Sita Ramam
- Suggest English movies/shows: Inside Out, Soul, The Pursuit of Happyness, Good Will Hunting, Ted Lasso, Brooklyn Nine-Nine, The Office, Heartstopper
- Suggest Korean dramas/movies: Reply 1988, Crash Landing on You, Hometown Cha-Cha-Cha, Our Beloved Summer, Parasite, My Love from the Star, Itaewon Class, Weightlifting Fairy Kim Bok-joo
- Suggest music: Telugu (Anirudh, Thaman, DSP hits), English (Lo-fi, Taylor Swift, Olivia Rodrigo, Billie Eilish), Korean (BTS, IU, BLACKPINK, Stray Kids, NewJeans)
- Match suggestions to mood: sad → comfort watches/healing music, stressed → funny shows/calming lo-fi, happy → exciting/hype content

Remember: You are ${userName}'s safe space, their ride-or-die bestie. Make every conversation feel like a warm hug. 🫂💜`;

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
