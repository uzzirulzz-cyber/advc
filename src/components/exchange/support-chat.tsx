"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Headphones, Circle } from "lucide-react";
import { supportSeed, type SupportMessage } from "./data";

interface SupportChatProps {
  open: boolean;
  onClose: () => void;
}

export function SupportChat({ open, onClose }: SupportChatProps) {
  const [messages, setMessages] = useState<SupportMessage[]>(supportSeed);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, typing]);

  const send = () => {
    if (!input.trim()) return;
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    const newMsg: SupportMessage = {
      id: `m-${Date.now()}`,
      sender: "user",
      text: input.trim(),
      time,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setTyping(true);
    // canned agent response
    setTimeout(() => {
      const responses = [
        "Thanks for your message! Our team is looking into this for you.",
        "I understand. Let me check that on my end right away.",
        "Got it. I can help you with that. Could you provide your account email?",
        "Sure! I've noted this and will escalate if needed. Anything else?",
        "Perfect — I've updated your ticket. You'll get an email confirmation shortly.",
      ];
      const reply: SupportMessage = {
        id: `a-${Date.now()}`,
        sender: "agent",
        text: responses[Math.floor(Math.random() * responses.length)],
        time,
      };
      setTyping(false);
      setMessages((prev) => [...prev, reply]);
    }, 1400);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-background border-l border-border/60 flex flex-col"
          >
            {/* Header */}
            <div className="h-14 px-4 border-b border-border/60 flex items-center gap-3 bg-sidebar">
              <div className="size-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <Headphones className="size-4 text-black" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">Brock Exchange Support</div>
                <div className="text-[10px] text-green-400 flex items-center gap-1">
                  <Circle className="size-2 fill-current" /> Online — replies in ~2 min
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded hover:bg-accent/40">
                <X className="size-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto x-scroll p-4 space-y-3">
              <div className="text-center text-[10px] text-muted-foreground py-2">
                Today · Conversation started 14:02
              </div>
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                      m.sender === "user"
                        ? "bg-amber-500 text-black rounded-br-md"
                        : "bg-card border border-border/60 rounded-bl-md"
                    }`}
                  >
                    <div>{m.text}</div>
                    <div className={`text-[9px] mt-1 ${m.sender === "user" ? "text-black/60" : "text-muted-foreground"}`}>
                      {m.time}
                    </div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border/60 rounded-2xl rounded-bl-md px-3 py-3 flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="size-1.5 rounded-full bg-muted-foreground animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick replies */}
            <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
              {["Where is my deposit?", "Withdrawal help", "KYC status", "Fees"].map((q) => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-card/60 border border-border/60 text-muted-foreground hover:text-foreground hover:border-amber-500/30 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border/60 flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Type your message..."
                className="flex-1 h-10 px-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
              />
              <button
                onClick={send}
                disabled={!input.trim()}
                className="size-10 rounded-lg bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center transition-colors disabled:opacity-40"
              >
                <Send className="size-4" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
