// app/api/v1/fortune/route.ts
import { NextResponse } from "next/server";
import { generateSlug } from "@/lib/slug";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/app/db";
import { fortunes } from "@/app/db/schema";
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
- Each fortune must be between 200 and 300 Japanese characters.
- The fortune text should match the intensity and sentiment of the assigned rank.
- Format must be exactly:

兄: <fortune text matching ${brotherRank}>
弟: <fortune text matching ${youngerRank}>

Tone constraints:
- 兄 = bright, casual, optimistic, friendly (but adjusted to rank)
- 弟 = gloomy, dry, cynical, slightly chaotic (but adjusted to rank)

Keep both responses concise and suitable for social media screenshots.

Next part is the user's wish.
`;
}

export async function POST(request: Request) {
  try {
    // --- Initialization ---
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

    // Step 3: Call GenAI with ranks and get result stream
    const result = await ai.models.generateContentStream({
      model: 'gemini-2.0-flash-001',
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "user", parts: [{ text: user_prompt }] },
      ]
    });

    // Step 4: Prepare for streaming response
    const slug = generateSlug();
    const encoder = new TextEncoder();
    let fullText = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result) {
            const text = chunk.text;
            if (text) {
              fullText += text;
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();

          // Step 5: Save to DB after stream ends (fire and forget from client perspective)
          try {
            const [brotherRaw, youngerRaw] = fullText.split("弟:");
            const brotherText = brotherRaw ? brotherRaw.replace("兄:", "").trim() : "";
            const youngerText = youngerRaw ? youngerRaw.trim() : "";

            if (brotherText && youngerText) {
              const id = crypto.randomUUID();
              const appVersion = "1.0.0";
              const promptVersion = "1.0.0";
              const version = `${appVersion}-${promptVersion}`;
              const createdAt = new Date().toISOString();

              await db.insert(fortunes).values({
                id,
                key: slug,
                version,
                prompt: user_prompt,
                brotherRank: ranks.brother,
                brotherText: brotherText,
                youngerRank: ranks.younger,
                youngerText: youngerText,
                createdAt,
              });
            } else {
              console.error("Failed to parse streamed fortune text for DB save:", fullText);
            }
          } catch (dbError) {
            console.error("Error saving fortune to DB:", dbError);
          }

        } catch (streamError) {
          console.error("Error in stream processing:", streamError);
          controller.error(streamError);
        }
      }
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Fortune-Slug": slug,
        "X-Fortune-Brother-Rank": encodeURIComponent(ranks.brother),
        "X-Fortune-Younger-Rank": encodeURIComponent(ranks.younger),
      },
    });

  } catch (error: any) {
    console.error("Error in /api/v1/fortune:", error.message);
    return NextResponse.json({ error: "An internal error occurred" }, { status: 500 });
  }
}
