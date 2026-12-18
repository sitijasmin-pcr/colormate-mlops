"use client";

import { useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface ChatProps {
  season?: string;
  undertone?: string;
  confidence?: number;
  palette?: string[];
}

interface Message {
  role: "user" | "model";
  text: string;
}

const QUICK_PROMPTS = [
  "Rekomendasi warna outfit untuk acara formal?",
  "Shade lipstik & blush apa yang paling cocok?",
  "Perhiasan emas atau perak yang lebih masuk?",
];

export default function ColorMateChat({
  season,
  undertone,
  confidence,
  palette,
}: ChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: season
        ? `Halo! Saya melihat hasil analisis warnamu adalah **${season}**. Ada rekomendasi outfit, makeup, atau warna rambut yang ingin kamu tanyakan?`
        : "Halo! Saya ColorMate AI Stylist. Lakukan pemindaian wajah atau tanyakan seputar personal color dan styling di sini.",
    },
  ]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const updatedHistory: Message[] = [...messages, { role: "user", text: trimmed }];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
          scan_context: season
            ? { season, undertone, confidence, palette }
            : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Terjadi kesalahan server.");

      setMessages([...updatedHistory, { role: "model", text: data.reply }]);
    } catch (err: any) {
      setMessages([
        ...updatedHistory,
        {
          role: "model",
          text: `Maaf, asisten sedang tidak dapat terhubung (${err.message}).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="w-80 sm:w-96 rounded-3xl bg-white shadow-2xl border border-rose-100 overflow-hidden flex flex-col max-h-[520px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#5D2E36] to-[#8C4A56] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm">ColorMate AI Stylist</h3>
              <p className="text-xs text-rose-100">
                {season ? `Konteks Aktif: ${season}` : "Konsultan Personal Color"}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-lg leading-none"
            >
              ✕
            </button>
          </div>

          {/* Area Pesan */}
          <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-[#FFF9F7] text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#5D2E36] text-white ml-8 rounded-br-sm"
                    : "bg-white text-stone-700 border border-rose-100 mr-6 rounded-bl-sm shadow-sm"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-stone-400 italic px-2">
                AI Stylist sedang menyusun rekomendasi...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          {season && messages.length <= 2 && (
            <div className="px-3 py-2 bg-[#FFF9F7] border-t border-rose-100 flex gap-1.5 overflow-x-auto">
              {QUICK_PROMPTS.map((q, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(q)}
                  className="text-xs whitespace-nowrap px-3 py-1.5 rounded-full bg-rose-50 text-[#5D2E36] border border-rose-200 hover:bg-rose-100 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-rose-100 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya seputar warna & gaya..."
              className="flex-1 text-sm px-3.5 py-2 rounded-full border border-rose-200 focus:outline-none focus:border-[#5D2E36]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2 rounded-full bg-[#5D2E36] text-white text-sm font-medium disabled:opacity-40"
            >
              Kirim
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="px-5 py-3.5 rounded-full bg-[#5D2E36] hover:bg-[#492229] text-white shadow-xl flex items-center gap-2 text-sm font-medium transition"
        >
          <span>✨ Tanya AI Stylist</span>
        </button>
      )}
    </div>
  );
}