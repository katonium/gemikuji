"use client";

import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Daruma from "./components/Daruma";
import Lantern from "./components/Lantern";

import FortuneClientPage from "./fortune/[slug]/fortune-client-page";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const [isStreaming, setIsStreaming] = useState(false);
  const [brotherText, setBrotherText] = useState("");
  const [youngerText, setYoungerText] = useState("");
  const [brotherRank, setBrotherRank] = useState("");
  const [youngerRank, setYoungerRank] = useState("");

  const targetBrotherText = useRef("");
  const targetYoungerText = useRef("");

  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      setBrotherText((current) => {
        const target = targetBrotherText.current;
        if (current.length < target.length) {
          return target.slice(0, current.length + 1);
        }
        return current;
      });

      setYoungerText((current) => {
        const target = targetYoungerText.current;
        if (current.length < target.length) {
          return target.slice(0, current.length + 1);
        }
        return current;
      });
    }, 30); // 30ms per character

    return () => clearInterval(interval);
  }, [isStreaming]);

  const handleFortune = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setIsStreaming(true);
    setBrotherText("");
    setYoungerText("");
    targetBrotherText.current = "";
    targetYoungerText.current = "";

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

      // Read headers
      const slug = response.headers.get("X-Fortune-Slug");
      const bRank = decodeURIComponent(response.headers.get("X-Fortune-Brother-Rank") || "");
      const yRank = decodeURIComponent(response.headers.get("X-Fortune-Younger-Rank") || "");

      setBrotherRank(bRank);
      setYoungerRank(yRank);

      // Read stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("Stream not supported");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Simple parsing logic
        const parts = buffer.split("弟:");
        if (parts.length > 0) {
          targetBrotherText.current = parts[0].replace("兄:", "").trim();
        }
        if (parts.length > 1) {
          targetYoungerText.current = parts[1].trim();
        }
      }

      // Finished
      setLoading(false);
      // Optional: Update URL to the permalink without reloading
      if (slug) {
        window.history.pushState({}, "", `/fortune/${slug}`);
      }

    } catch (err: any) {
      setError(err.message || "予期せぬエラーが発生しました。");
      setLoading(false);
      setIsStreaming(false);
    }
  };

  if (isStreaming || (brotherText && youngerText)) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <FortuneClientPage
          prompt={prompt}
          olderBrotherFortune={brotherText}
          youngerBrotherFortune={youngerText}
          olderBrotherRank={brotherRank}
          youngerBrotherRank={youngerRank}
        />
      </div>
    );
  }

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
        <p>&copy; 2026 Gemikuji.</p>
      </footer>
    </div>
  );
}
