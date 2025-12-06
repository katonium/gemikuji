"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Daruma from "./components/Daruma";
import Lantern from "./components/Lantern";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleFortune = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/fortune", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ user_prompt: prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "占いに失敗しました。");
      }

      const data = await response.json();
      router.push(`/fortune/${data.slug}`);
    } catch (err: any) {
      setError(err.message || "予期せぬエラーが発生しました。");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen justify-center items-center font-sans p-4 bg-background text-foreground overflow-hidden">
      <Lantern className="absolute top-[-20px] left-[-20px] opacity-50 transform -rotate-12" />
      <Daruma className="absolute bottom-[-20px] right-[-20px] opacity-50 transform rotate-12" />

      <main className="flex flex-col items-center text-center w-full max-w-lg z-10">
        <div className="my-8">
          <Image
            src="/title.png"
            alt="じぇみくじ"
            width={400}
            height={300}
            priority
          />
        </div>

        <div className="w-full">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={50}
            placeholder="2026年の運勢は？"
            className="w-full p-4 border rounded-lg resize-none focus:ring-2 focus:ring-[hsl(var(--primary-red))] focus:outline-none bg-background"
            style={{
              borderColor: 'hsl(var(--primary-red) / 0.5)',
              minHeight: '100px',
            }}
          />
          <div className="text-right text-sm text-foreground/60 mt-1">
            {prompt.length}/50
          </div>
        </div>

        {error && <p className="text-red-500 mt-2">{error}</p>}

        <button
          onClick={handleFortune}
          disabled={!prompt.trim() || loading}
          className="mt-6 px-8 py-4 bg-[hsl(var(--primary-red))] text-white font-bold rounded-full transition-opacity disabled:opacity-50 enabled:hover:opacity-90"
        >
          {loading ? "占っています..." : "双子に占ってもらう！"}
        </button>
      </main>

      <footer className="absolute bottom-4 text-xs text-foreground/50 z-10">
        <p>&copy; 2025 Gemikuji.</p>
      </footer>
    </div>
  );
}
