// app/api/v1/fortune/route.ts
import { NextResponse } from "next/server";
import { generateSlug } from "@/lib/slug";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/app/db";
import { fortunes } from "@/app/db/schema";
import { FortuneRequestSchema, FortuneResponseSchema, FortuneRank } from "@/lib/types";
import { pollBothFortuneRanks } from "@/lib/fortune-rank";

function buildSystemPrompt(brotherRank: FortuneRank, youngerRank: FortuneRank): string {
  return `You are two complementary fortune interpreters:
- 兄 = 楽観的で前向き。柔らかく励ますタイプ。
- 弟 = 現実的で慎重。少し皮肉めだが、ユーザーを貶さない。

You do NOT decide the fortune ranks.
They are already assigned.

Fortune ranks:
- 兄: ${brotherRank}
- 弟: ${youngerRank}

Your job:
- 兄と弟は、与えられた運勢を「別の角度から解釈」してコメントする。
- 兄は「良い面・可能性・動けるポイント」を見る。
- 弟は「注意点・リスク・過信しない方がいい部分」を見る。
- 二人ともユーザーの願い（質問内容）に寄り添い、具体性のある助言を含める。

Tone rules:
- 兄：落ち着いた明るさ。過度にテンションを上げない。
- 弟：冷静・ドライ。否定や悪口は禁止。あくまで現実的な助言。
- 世界観は薄め。キャラの存在を強調しない。
- 内容（助言・示唆）が主役で、キャラは“口調の差”程度。

Output rules:
- 日本語のみ
- 兄・弟それぞれ 200〜300文字
- 運勢の善悪はセリフのテンションではなく「視点」で調整する
- SNSに載せても読みやすい自然な文体にする

Format must be EXACT:

兄: <text for ${brotherRank}>
弟: <text for ${youngerRank}>

Next message will contain the user's wish.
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
          // Step 5: Save to DB after stream ends
          // We must await this BEFORE closing the controller, otherwise Vercel/Serverless 
          // might freeze the CPU immediately after the response stream closes, killing the DB write.
          try {
            console.log("Stream finished. Full text:", fullText);
            const [brotherRaw, youngerRaw] = fullText.split("弟:");
            const brotherText = brotherRaw ? brotherRaw.replace("兄:", "").trim() : "";
            const youngerText = youngerRaw ? youngerRaw.trim() : "";

            console.log("Parsed for DB - Brother:", brotherText);
            console.log("Parsed for DB - Younger:", youngerText);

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

          controller.close();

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
