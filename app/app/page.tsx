"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Daruma from "./components/Daruma";
import Lantern from "./components/Lantern";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const router = useRouter();

  const handleFortune = () => {
    if (prompt.trim()) {
      const slug = btoa(encodeURIComponent(prompt));
      router.push(`/fortune/${slug}`);
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen justify-center items-center font-sans p-4 bg-background text-foreground overflow-hidden">
      <Lantern className="absolute top-[-20px] left-[-20px] opacity-50 transform -rotate-12" />
      <Daruma className="absolute bottom-[-20px] right-[-20px] opacity-50 transform rotate-12" />

      <main className="flex flex-col items-center text-center w-full max-w-lg z-10">
        {/* User requested an image for the title, so text title is removed */}
        <div className="my-8 h-24 flex items-center justify-center">
           {/* Placeholder for Title Image */}
           <div className="w-48 h-20 bg-[hsl(var(--primary-red)/0.2)] rounded-lg flex items-center justify-center">
            <p className="text-sm text-[hsl(var(--primary-red))]">Title Image</p>
           </div>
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

        <button
          onClick={handleFortune}
          disabled={!prompt.trim()}
          className="mt-6 px-8 py-4 bg-[hsl(var(--primary-red))] text-white font-bold rounded-full transition-opacity disabled:opacity-50 enabled:hover:opacity-90"
        >
          双子に占ってもらう！
        </button>
      </main>

      <footer className="absolute bottom-4 text-xs text-foreground/50 z-10">
        <p>&copy; 2025 Gemikuji.</p>
      </footer>
    </div>
  );
}
