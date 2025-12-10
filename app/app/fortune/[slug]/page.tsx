import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { db } from "@/app/db";
import { fortunes } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import FortuneClientPage from './fortune-client-page';

async function getFortuneData(slug: string) {
  try {
    const result = await db.select().from(fortunes).where(eq(fortunes.key, slug)).limit(1);

    if (result.length === 0) {
      return null;
    }

    const row = result[0];
    return {
      prompt: row.prompt,
      rank: row.rank,
      brother_text: row.brotherText,
      younger_text: row.youngerText,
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
  let rank = fortune?.rank ?? '大吉';

  const searchParams = new URLSearchParams({
    prompt,
    rank,
  });

  // In a real deployment, this should be an absolute URL
  // e.g., `${process.env.VERCEL_URL}/api/og?${searchParams}`
  const ogImageUrl = `/api/og?${searchParams}`;

  return {
    title: `じぇみくじ - ${prompt}`,
    description: `運勢「${rank}」 兄「${olderBrotherFortune}」 弟「${youngerBrotherFortune}」`,
    openGraph: {
      title: `じぇみくじ - ${prompt}`,
      description: `運勢は「${rank}」！兄「${olderBrotherFortune}」、弟「${youngerBrotherFortune}」と占いました。`,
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
      description: `#じぇみくじ で運勢を占ったよ！`,
      images: [ogImageUrl],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const fortune = await getFortuneData(slug);

  if (!fortune) {
    redirect('/');
  }

  return (
    <FortuneClientPage
      prompt={fortune.prompt}
      olderBrotherFortune={fortune.brother_text}
      youngerBrotherFortune={fortune.younger_text}
      rank={fortune.rank}
    />
  );
}
