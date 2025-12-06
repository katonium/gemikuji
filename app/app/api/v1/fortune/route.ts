// app/api/v1/fortune/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@libsql/client";
import { generateSlug } from "@/lib/slug";
import { GoogleGenAI } from "@google/genai";
import { FortuneRequestSchema, FortuneResponseSchema, FortuneRank } from "@/lib/types";
import { pollBothFortuneRanks } from "@/lib/fortune-rank";

function buildSystemPrompt(brotherRank: FortuneRank, youngerRank: FortuneRank): string {
  return `You are two fortune spirits: an energetic, cheerful older brother ("兄") and a gloomy, pessimistic younger brother ("弟").
You will provide fortune readings based on the assigned fortune ranks.

Fortune ranks for this reading:
- 兄 (older brother): ${brotherRank}
- 弟 (younger brother): ${youngerRank}

Rules:
- Output must be Japanese only.
- Each fortune must be under 100 Japanese characters.
- The fortune text should match the intensity and sentiment of the assigned rank.
- Format must be exactly:

兄: <fortune text matching ${brotherRank}>
弟: <fortune text matching ${youngerRank}>

Tone constraints:
- 兄 = bright, casual, optimistic, friendly (but adjusted to rank)
- 弟 = gloomy, dry, cynical, slightly chaotic (but adjusted to rank)

Keep both responses concise and suitable for social media screenshots.`;
}

export async function POST(request: Request) {
  try {
    // --- Initialization ---
    if (!process.env.TURSO_DATABASE_URL) {
      throw new Error("Server configuration error: TURSO_DATABASE_URL is not defined.");
    }
    if (!process.env.TURSO_AUTH_TOKEN) {
      throw new Error("Server configuration error: TURSO_AUTH_TOKEN is not defined.");
    }
    if (!process.env.BASE64ENCODED_SERVICEACCOUNT_JSON) {
      throw new Error("Server configuration error: BASE64ENCODED_SERVICEACCOUNT_JSON is not defined.");
    }
    if (!process.env.GOOGLE_CLOUD_PROJECT) {
      throw new Error("Server configuration error: GOOGLE_CLOUD_PROJECT is not defined.");
    }
    if (!process.env.GOOGLE_CLOUD_LOCATION) {
      throw new Error("Server configuration error: GOOGLE_CLOUD_LOCATION is not defined.");
    }

    const serviceAccount = JSON.parse(Buffer.from(process.env.BASE64ENCODED_SERVICEACCOUNT_JSON, 'base64').toString('utf-8'));
    const ai = new GoogleGenAI({
      vertexai: true,
      project: process.env.GOOGLE_CLOUD_PROJECT,
      location: process.env.GOOGLE_CLOUD_LOCATION,
      googleAuthOptions: {
        credentials: serviceAccount
      },
    });
    const db = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    // --- End of initialization ---

    // Step 1: Validate request using Zod
    const body = await request.json();
    const validationResult = FortuneRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json({
        error: "Invalid request",
        details: validationResult.error.issues
      }, { status: 400 });
    }

    const { user_prompt } = validationResult.data;

    // Step 2: Poll fortune ranks for both brothers
    const ranks = pollBothFortuneRanks();
    const systemPrompt = buildSystemPrompt(ranks.brother, ranks.younger);

    // Step 3: Call GenAI with ranks and get result
    const result = await ai.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\n" + "=======" + "\n\n" + user_prompt }] },
      ]
    });

    const text = result.text;
    if (!text) {
      console.error("Gemini response is empty");
      return NextResponse.json({ error: "Failed to get fortune from spirits. The response format was unexpected." }, { status: 500 });
    }

    const [brotherRaw, youngerRaw] = text.split("弟:");
    const brotherText = brotherRaw.replace("兄:", "").trim();
    const youngerText = youngerRaw.trim();

    if (!brotherText || !youngerText) {
      console.error("Failed to parse Gemini response:", text);
      return NextResponse.json({ error: "Failed to get fortune from spirits. The response format was unexpected." }, { status: 500 });
    }

    // Step 4: Insert data into DB
    const id = crypto.randomUUID();
    const slug = generateSlug();
    const appVersion = "1.0.0";
    const promptVersion = "1.0.0";
    const version = `${appVersion}-${promptVersion}`;
    const createdAt = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO fortunes (id, key, version, prompt, brother_rank, brother_text, younger_rank, younger_text, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, slug, version, user_prompt, ranks.brother, brotherText, ranks.younger, youngerText, createdAt],
    });

    // Step 5: Return response with new structure
    const response = {
      slug,
      prompt: user_prompt,
      created_at: createdAt,
      reading_data: {
        brother: {
          rank: ranks.brother,
          text: brotherText,
        },
        younger: {
          rank: ranks.younger,
          text: youngerText,
        },
      },
    };

    // Validate response before sending
    const responseValidation = FortuneResponseSchema.safeParse(response);
    if (!responseValidation.success) {
      console.error("Response validation failed:", responseValidation.error);
      return NextResponse.json({ error: "Internal error: invalid response structure" }, { status: 500 });
    }

    return NextResponse.json(response);

  } catch (error: any) {
    console.error("Error in /api/v1/fortune:", error.message);
    return NextResponse.json({ error: "An internal error occurred" }, { status: 500 });
  }
}
