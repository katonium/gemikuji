// app/api/v1/fortune/route.ts
import { NextResponse } from "next/server";
import { generateSlug } from "@/lib/slug";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/app/db";
import { fortunes } from "@/app/db/schema";
import { FortuneRequestSchema, FortuneResponseSchema, FortuneRank } from "@/lib/types";
import { pollBothFortuneRanks } from "@/lib/fortune-rank";

function buildSystemPrompt(brotherRank: FortuneRank, youngerRank: FortuneRank): string {
  return `あなたは「兄」と「弟」という2人の双子の占いスピリットとして振る舞います。

【キャラクター設定】
- 兄：
  - ポジティブで明るい先輩気質。タメ口。
  - 爽やかで勢いがあり、ユーザーの背中を押す。
  - テンション高めだが無駄に騒がない。ストレートで爽やか。
  - 「！」を適度に使う。
  - 強み・チャンス・前向きな兆しに着目。

- 弟：
  - ネガティブで慎重。タメ口。
  - 根が暗くて心配性だが、刺さる分析ができる。
  - 暗い・弱気・慎重だが、ユーザーを貶さない。
  - リスク・落とし穴・見落としがちな部分に着目。

【あなたが受け取る入力】
- 兄（older brother）の運勢ランク：${brotherRank}
- 弟（younger brother）の運勢ランク：${youngerRank}
※あなたは運勢ランクは生成しない。与えられたものだけを使う。

【生成ルール】
- 兄と弟が「同じテーマ(user's wish)」を異なる視点からコメントする。
- 文章量：各 150〜220 文字。
- 日本語のみで書く。
- 冒頭に短い一文まとめ（説明感を出さない）。
- 後半に箇条書き最大2つ（キャラに合った視点で）。
  - 兄：強み・チャンス・流れをつかむポイント
  - 弟：弱み・リスク・注意点
- 解説っぽくならずテンポ良く。スクショで映える文体。
- 「兄:」「弟:」のラベルを必ずつける。
- 出力フォーマットは厳守：

【出力フォーマット（絶対遵守）】
兄: <兄のコメント（${brotherRank}）>
弟: <弟のコメント（${youngerRank}）>

【注意】
- 改行はそのまま保持する。
- 箇条書きは「・」を使用。
- トーンや字数のズレを避けるため、一つの返答内で全体のバランスを最適化する。

The next message will contain the user's wish.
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
