// app/lib/types.ts
import { z } from "zod";

// Fortune ranks
export const FORTUNE_RANKS = [
  "超吉",
  "大吉",
  "中吉",
  "小吉",
  "吉",
  "末吉",
  "凶",
  "大凶"
] as const;

export type FortuneRank = typeof FORTUNE_RANKS[number];

// Zod schemas for request/response validation
export const FortuneRequestSchema = z.object({
  user_prompt: z.string().min(1).max(50),
});

export const FortuneReadingSchema = z.object({
  rank: z.enum(FORTUNE_RANKS),
  text: z.string(),
});

export const FortuneResponseSchema = z.object({
  slug: z.string(),
  prompt: z.string(),
  created_at: z.string(),
  rank: z.enum(FORTUNE_RANKS),
  reading_data: z.object({
    brother: z.string(),
    younger: z.string(),
  }),
});

// TypeScript types inferred from Zod schemas
export type FortuneRequest = z.infer<typeof FortuneRequestSchema>;
export type FortuneReading = z.infer<typeof FortuneReadingSchema>;
export type FortuneResponse = z.infer<typeof FortuneResponseSchema>;
