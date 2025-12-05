"use client";

import Link from "next/link";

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


type FortuneClientPageProps = {
    prompt: string;
};

export default function FortuneClientPage({ prompt }: FortuneClientPageProps) {

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert("リンクをコピーしました！");
    });
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center font-sans p-4 sm:p-8 bg-background text-foreground">
      <main className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-lg">あなたの問い</p>
          <h1 className="text-2xl font-bold break-words" style={{ color: 'hsl(var(--primary-red))' }}>
            {prompt}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Older Brother's Card */}
          <div className="p-6 rounded-lg shadow-lg" style={{ backgroundColor: 'hsl(var(--brother-older-bg))', color: 'hsl(var(--brother-older-text))' }}>
            <h2 className="text-xl font-bold mb-4">{olderBrotherFortune.title}</h2>
            <p className="text-6xl font-bold text-center my-4" style={{ color: 'hsl(var(--primary-red))' }}>{olderBrotherFortune.fortune}</p>
            <p>{olderBrotherFortune.message}</p>
          </div>

          {/* Younger Brother's Card */}
          <div className="p-6 rounded-lg shadow-lg md:transform md:-rotate-3" style={{ backgroundColor: 'hsl(var(--brother-younger-bg))', color: 'hsl(var(--brother-younger-text))' }}>
            <h2 className="text-xl font-bold mb-4">{youngerBrotherFortune.title}</h2>
            <p className="text-6xl font-bold text-center my-4">{youngerBrotherFortune.fortune}</p>
            <p>{youngerBrotherFortune.message}</p>
          </div>
        </div>

        <div className="text-center mt-12">
          <div className="flex justify-center items-center gap-4">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`私の2026年の運勢は…\n\n${prompt}\n\n#じぇみくじ`)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-gray-800 text-white font-bold rounded-full hover:bg-gray-700"
            >
              Xでシェア
            </a>
            <button
              onClick={handleCopyLink}
              className="px-6 py-3 border rounded-full font-bold"
              style={{ borderColor: 'hsl(var(--primary-red))', color: 'hsl(var(--primary-red))' }}
            >
              リンクをコピー
            </button>
          </div>
          <Link href="/" className="inline-block mt-8 text-foreground/70 hover:text-foreground">
            トップに戻る
          </Link>
        </div>
      </main>
      <footer className="absolute bottom-4 text-xs text-foreground/50">
        <p>&copy; 2025 Gemikuji.</p>
      </footer>
    </div>
  );
}
