import type { Metadata } from 'next';
import FortuneClientPage from './fortune-client-page';

// Placeholder fortune data
const olderBrotherFortune = {
  title: "兄の占いの結果",
  fortune: "大吉",
  message: "輝かしい未来が待っています！自信を持って前に進むことで、あらゆる願いが叶うでしょう。新しい挑戦に最適な年です。",
};

const youngerBrotherFortune = {
  title: "弟の占いの結果",
  fortune: "吉",
  message: "静かなる変化の年。足元を固め、じっくりと計画を練ることが成功の鍵です。予期せぬ出会いが新たな道を開くかもしれません。",
};

type Props = {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  let prompt = 'あなたの運勢';
  try {
    prompt = decodeURIComponent(atob(params.slug));
  } catch (e) {
    // Ignore decode error
  }

  const searchParams = new URLSearchParams({
    prompt,
    older: olderBrotherFortune.fortune,
    younger: youngerBrotherFortune.fortune,
  });

  // In a real deployment, this should be an absolute URL
  // e.g., `${process.env.VERCEL_URL}/api/og?${searchParams}`
  const ogImageUrl = `/api/og?${searchParams}`;

  return {
    title: `じぇみくじ - ${prompt}`,
    description: `兄「${olderBrotherFortune.fortune}」 弟「${youngerBrotherFortune.fortune}」`,
    openGraph: {
      title: `じぇみくじ - ${prompt}`,
      description: `兄は「${olderBrotherFortune.fortune}」、弟は「${youngerBrotherFortune.fortune}」と占いました。`,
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
      description: `兄は「${olderBrotherFortune.fortune}」、弟は「${youngerBrotherFortune.fortune}」と占いました。`,
      images: [ogImageUrl],
    },
  };
}

export default function Page({ params }: Props) {
  let prompt = 'あなたの運勢';
  try {
    prompt = decodeURIComponent(atob(params.slug));
  } catch (e) {
    //
  }

  return <FortuneClientPage prompt={prompt} />;
}
