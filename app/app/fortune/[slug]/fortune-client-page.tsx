"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

type FortuneClientPageProps = {
  prompt: string;
  rank: string;
  olderBrotherFortune: string;
  youngerBrotherFortune: string;
};

export default function FortuneClientPage({
  prompt,
  rank,
  olderBrotherFortune,
  youngerBrotherFortune,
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

  const handleShare = () => {
    const url = window.location.href;
    const text = ` #じぇみくじ で2026年の運勢を占ってもらったよ`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col min-h-screen font-sans p-4 sm:p-8 text-foreground">
      <main className="w-full max-w-4xl mx-auto flex-grow flex flex-col justify-center">
        <div className="flex flex-col items-center mb-4">
          <h1 className="text-lg font-bold break-words mb-2 px-6 py-3 rounded-xl bg-white border border-gray-300">
            {prompt}
          </h1>
          <div className="text-6xl md:text-8xl font-bold my-2 px-8 py-4 rounded-2xl bg-[hsl(var(--primary-red))] text-white">
            {rank}
          </div>
          <div>
            <Image
              src="/result.svg"
              alt="Result Illustration"
              width={300}
              height={300}
              className="w-full max-w-[300px] h-auto"
              priority
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
          {/* Older Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg" style={{ backgroundColor: 'hsl(var(--brother-older-bg))', color: 'hsl(var(--brother-older-text))' }}>
            <div className="flex justify-center min-h-[150px]">
              <p className="text-sm md:text-lg mt-2 leading-loose tracking-widest whitespace-pre-wrap">{olderBrotherFortune}</p>
            </div>
          </div>

          {/* Younger Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg md:transform md:-rotate-3" style={{ backgroundColor: 'hsl(var(--brother-younger-bg))', color: 'hsl(var(--brother-younger-text))' }}>
            <div className="flex justify-center min-h-[150px]">
              <p className="text-sm md:text-lg mt-2 leading-loose tracking-widest whitespace-pre-wrap">{youngerBrotherFortune}</p>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <div className="flex justify-center items-center gap-4">
            <button
              onClick={handleShare}
              className="px-6 py-3 bg-gray-800 text-white font-bold rounded-full hover:bg-gray-700"
            >
              Xでシェア
            </button>
            <button
              onClick={handleCopyLink}
              className="px-6 py-3 border rounded-full font-bold"
              style={{ borderColor: 'hsl(var(--primary-red))', color: 'hsl(var(--primary-red))', backgroundColor: 'white' }}
            >
              リンクをコピー
            </button>
          </div>
          <a
            href="/"
            className="inline-block mt-8 px-6 py-3 font-bold bg-white border border-gray-300 rounded-full text-foreground hover:bg-gray-50 transition-colors"
          >
            トップに戻る
          </a>
        </div>
      </main>
      <footer className="w-full text-center py-4 text-xs text-foreground/50">
        <p>&copy; 2026 Gemikuji.</p>
      </footer>
    </div>
  );
}
