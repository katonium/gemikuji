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
    <div className="flex flex-col min-h-screen font-sans p-4 sm:p-8 text-foreground">
      <main className="w-full max-w-4xl mx-auto flex-grow flex flex-col justify-center">
        <div className="text-center mb-8">

          <h1 className="text-2xl font-bold break-words" style={{ color: 'hsl(var(--primary-red))' }}>
            {prompt}
          </h1>
        </div>

        <div className="grid grid-cols-1 min-[350px]:grid-cols-2 gap-3 md:gap-8">
          {/* Older Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg" style={{ backgroundColor: 'hsl(var(--brother-older-bg))', color: 'hsl(var(--brother-older-text))' }}>
            <p className="text-4xl md:text-6xl font-bold text-center my-2 md:my-4" style={{ color: 'hsl(var(--primary-red))' }}>{olderBrotherRank}</p>
            <div className="flex justify-center min-h-[200px]">
              <p className="text-sm md:text-lg mt-2 md:mt-4 leading-loose tracking-widest whitespace-pre-wrap">{olderBrotherFortune}</p>
            </div>
          </div>

          {/* Younger Brother's Card */}
          <div className="p-3 md:p-6 rounded-lg shadow-lg md:transform md:-rotate-3" style={{ backgroundColor: 'hsl(var(--brother-younger-bg))', color: 'hsl(var(--brother-younger-text))' }}>
            <p className="text-4xl md:text-6xl font-bold text-center my-2 md:my-4">{youngerBrotherRank}</p>
            <div className="flex justify-center min-h-[200px]">
              <p className="text-sm md:text-lg mt-2 md:mt-4 leading-loose tracking-widest whitespace-pre-wrap">{youngerBrotherFortune}</p>
            </div>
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
