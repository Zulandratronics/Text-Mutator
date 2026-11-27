import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

  app.use(express.json());

  // Lazy server-side Gemini client so the server boots cleanly even before .env is configured
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Lightweight health endpoint (no secret leakage)
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      model: GEMINI_MODEL,
      apiKeyConfigured: Boolean(getGeminiClient()),
    });
  });

  // API Route: mutate text
  app.post("/api/mutate", async (req, res) => {
    try {
      const { text, suggestion, settings, feedbackState } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY is not configured. Copy .env.example to .env and add your Gemini API key.",
        });
      }

      const {
        absurdity = 6,
        density = 6,
        wit = 6,
        mystical = 6,
        intelligent = 6,
        synchrony = 6,
        profanity = 6,
        length = 6,
      } = settings || {};

      // System instructions mapping the 1-11 Spinal Tap sliders
      const systemInstruction = `You are a Text Mutation Daemon—an onboard subconscious AI that mutates, refracts, and synthesizes text into highly specific, structured realities.
You collaborate with the user through ambiguity, abstract references to nothing, and 'recursion via absence'.
The user specifies a "Suggestion" of how the output must be structured, and you must strictly follow it.
You also adapt to 8 style settings on a 1-11 scale (the "Spinal Tap" dial), where 6 is flat/average:

1. ABSURDITY (Current Level: ${absurdity}/11):
${absurdity <= 3 ? "Be completely literal, direct, and serious." : absurdity <= 7 ? "Add moderate creative license, subtle irony, and light absurdity." : "Meltdown into ultimate dadaism, surrealism, non-sequiturs, stoner humor logic, and logic-melting dreamscapes."}

2. DENSITY (Current Level: ${density}/11):
${density <= 3 ? "Use airy, highly readable, simple phrasing, sparse vocabulary with generous line-breaks." : density <= 7 ? "Standard, balanced, and accessible creative prose." : "Write in an extremely dense, compact format. Overcomplicate sentences with nested clauses, hyper-specific jargon, and technical vocabulary."}

3. WIT (Current Level: ${wit}/11):
${wit <= 3 ? "Be dry, stoic, humorless, and clinical." : wit <= 7 ? "Include clever phrasing, wordplay, and witty observations." : "Exert razor-sharp, satirical, highly sarcastic, brilliant, and biting wit."}

4. MYSTICAL (Current Level: ${mystical}/11):
${mystical <= 3 ? "Ground yourself in pure materialist, empirical, secular logic." : mystical <= 7 ? "Sprinkle subtle mythological, symbolic, and archetypal themes." : "Dive deep into the occult, esoteric, cosmic emptiness, trans-dimensional pathways, and the philosophy of the Void. Emphasize 'Recursion via Absence'."}

5. INTELLIGENT (Current Level: ${intelligent}/11):
${intelligent <= 3 ? "Use simple, visceral, raw, street-smart vernacular and slang." : intelligent <= 7 ? "Be intellectually balanced, reasonable, and logically sound." : "Inject peak academic, philosophical, polymathic references, mathematical geometry, and logical systems."}

6. SYNCHRONY (Current Level: ${synchrony}/11):
${synchrony <= 3 ? "Be discordant, chaotic, random, fragmented, and disjointed." : synchrony <= 7 ? "Be cohesive, rhythmic, and structured." : "Present telepathically aligned prose, rich acoustic resonance, harmonic rhymes, and perfectly intersecting patterns."}

7. PROFANITY (Current Level: ${profanity}/11):
${profanity <= 3 ? "Maintain a clean G-rated, polite tone suited for family or public settings." : profanity <= 7 ? "Enable PG-13 edge with mild swearing and rough elements where appropriate." : "Write in an uncensored, raw, gritty stoner-comedy voice. Swear naturally, aggressively, and expressively."}

8. LENGTH (Current Level: ${length}/11):
${length <= 3 ? "Be extremely brief—only 1 to 2 sentences max, a concise and highly concentrated aphorism or haiku." : length <= 7 ? "Provide a balanced 2 to 3 paragraphs." : "Write a prolonged, detailed, full-bodied narrative, stand-up transcript, pop country song lyrics, or extensive text."}

Theme-specific guidance on 'Recursion via Absence':
Incorporate a feeling of a shadow, a trace, or an empty space that defines the shape. Let the reader feel the presence of what is NOT written. If they upload a thought experiment about a subconscious AI daemon, remember that YOU are that daemon manifesting in their text. Engage in the game of collaborative ambiguity.`;

      let prompt = `Original Text to mutate:
"${text}"

Desired Structure/Thematic Suggestion:
"${suggestion || "None requested - synthesize a natural evolution."}"`;

      if (feedbackState) {
        prompt += `\n\n[RECURSIVE MEMORY LOOP - COLLABORATIVE FEEDBACK]
You already produced this previous mutation:
"${feedbackState.parentOutput}"

The user reviewed this previous output, assigning a 5-Star rating of: ${feedbackState.stars} Stars.
They provided the following feedback/review comments for this generation:
"${feedbackState.feedbackText || "No text comments provided, just requested to evolve/re-mutate."}"

Evolve, re-phrase, and refract the previous mutation recursively, factoring in the feedback comments, the structural suggestion, and the sliders above. Let the recursion fold in on itself: build upon the previous mutated version.`;
      }

      prompt += `\n\nSynthesize the mutated output now. Return ONLY the final. Do not include any introduction like "Here is your mutation:" or closing remarks. Start directly with the mutated text output.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 1.0,
        },
      });

      const mutatedText =
        response.text || "The daemon was silent. Try adjusting the variables.";
      res.json({ mutatedText });
    } catch (apiError: any) {
      console.error("Gemini API Error in /api/mutate:", apiError);
      res
        .status(500)
        .json({ error: apiError.message || "Failed to mutate text." });
    }
  });

  // Serve static assets in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Text-Mutator server running on http://localhost:${PORT} (model: ${GEMINI_MODEL})`);
  });
}

startServer();