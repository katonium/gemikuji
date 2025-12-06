import type { Metadata } from 'next';
import { createClient } from "@libsql/client";
import FortuneClientPage from './fortune-client-page';

// Initialize Turso client outside the functions to avoid re-initialization on every call
if (!process.env.TURSO_DATABASE_URL) {
  throw new Error("TURSO_DATABASE_URL is not defined");
}
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function getFortuneData(slug: string) {
  try {
    const result = await db.execute({
      sql: `SELECT prompt, brother_rank, brother_text, younger_rank, younger_text FROM fortunes WHERE key = ?`,
      args: [slug],
    });

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      prompt: row.prompt as string,
      brother_rank: row.brother_rank as string,
      brother_text: row.brother_text as string,
      younger_rank: row.younger_rank as string,
      younger_text: row.younger_text as string,
    };
  } catch (error) {
    console.error("Error fetching fortune data:", error);
    return null;
  }
}

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const fortune = await getFortuneData(slug);

  let prompt = fortune?.prompt ?? 'あなたの運勢';
  let olderBrotherFortune = fortune?.brother_text ?? '運気上昇中！';
  let youngerBrotherFortune = fortune?.younger_text ?? '無難に過ごせ';
  let olderBrotherRank = fortune?.brother_rank ?? '大吉';
  let youngerBrotherRank = fortune?.younger_rank ?? '吉';

  const searchParams = new URLSearchParams({
    prompt,
    older: olderBrotherRank,
    younger: youngerBrotherRank,
  });

  // In a real deployment, this should be an absolute URL
  // e.g., `${process.env.VERCEL_URL}/api/og?${searchParams}`
  const ogImageUrl = `/api/og?${searchParams}`;

  return {
    title: `じぇみくじ - ${prompt}`,
    description: `兄「${olderBrotherRank}」 弟「${youngerBrotherRank}」`,
    openGraph: {
      title: `じぇみくじ - ${prompt}`,
      description: `兄は「${olderBrotherRank}」（${olderBrotherFortune}）、弟は「${youngerBrotherRank}」（${youngerBrotherFortune}）と占いました。`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: 'じぇみくじの結果',
        },
      ],
      locale: 'ja_JP',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `じぇみくじ - ${prompt}`,
      description: `兄は「${olderBrotherRank}」（${olderBrotherFortune}）、弟は「${youngerBrotherRank}」（${youngerBrotherFortune}）と占いました。`,
      images: [ogImageUrl],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const fortune = await getFortuneData(slug);

  if (!fortune) {
    // Handle not found case, e.g., redirect to homepage or show a 404
    // For now, let's just use default values
    return (
      <FortuneClientPage
        prompt="運勢が見つかりませんでした"
        olderBrotherFortune="不明"
        youngerBrotherFortune="不明"
        olderBrotherRank="吉"
        youngerBrotherRank="吉"
      />
    );
  }

  return (
    <FortuneClientPage
      prompt={fortune.prompt}
      olderBrotherFortune={fortune.brother_text}
      youngerBrotherFortune={fortune.younger_text}
      olderBrotherRank={fortune.brother_rank}
      youngerBrotherRank={fortune.younger_rank}
    />
  );
}
