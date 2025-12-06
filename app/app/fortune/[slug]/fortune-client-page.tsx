"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type FortuneClientPageProps = {
  prompt: string;
  olderBrotherFortune: string;
  youngerBrotherFortune: string;
  olderBrotherRank: string;
  youngerBrotherRank: string;
};

export default function FortuneClientPage({
  prompt,
  olderBrotherFortune,
  youngerBrotherFortune,
  olderBrotherRank,
  youngerBrotherRank
}: FortuneClientPageProps) {
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    setCurrentUrl(window.location.href);
  }, []);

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

        <div className="grid grid-cols-1 min-[350px]:grid-cols-2 gap-3 md:gap-8">
          {/* Older Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg" style={{ backgroundColor: 'hsl(var(--brother-older-bg))', color: 'hsl(var(--brother-older-text))' }}>
            <h2 className="text-sm md:text-xl font-bold mb-2 md:mb-4">兄の占いの結果</h2>
            <p className="text-4xl md:text-6xl font-bold text-center my-2 md:my-4" style={{ color: 'hsl(var(--primary-red))' }}>{olderBrotherRank}</p>
            <p className="text-sm md:text-lg mt-2 md:mt-4">{olderBrotherFortune}</p>
          </div>

          {/* Younger Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg md:transform md:-rotate-3" style={{ backgroundColor: 'hsl(var(--brother-younger-bg))', color: 'hsl(var(--brother-younger-text))' }}>
            <h2 className="text-sm md:text-xl font-bold mb-2 md:mb-4">弟の占いの結果</h2>
            <p className="text-4xl md:text-6xl font-bold text-center my-2 md:my-4">{youngerBrotherRank}</p>
            <p className="text-sm md:text-lg mt-2 md:mt-4">{youngerBrotherFortune}</p>
          </div>
        </div>

        <div className="text-center mt-12">
          <div className="flex justify-center items-center gap-4">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`私の2026年の運勢は…\n\n${prompt}\n\n#じぇみくじ\n\n兄は「${olderBrotherRank}」（${olderBrotherFortune}）、弟は「${youngerBrotherRank}」（${youngerBrotherFortune}）と占いました。`)}&url=${encodeURIComponent(currentUrl)}`}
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
          <a href="/" className="inline-block mt-8 text-foreground/70 hover:text-foreground">
            トップに戻る
          </a>
        </div>
      </main>
      <footer className="absolute bottom-4 text-xs text-foreground/50">
        <p>&copy; 2026 Gemikuji.</p>
      </footer>
    </div>
  );
}
