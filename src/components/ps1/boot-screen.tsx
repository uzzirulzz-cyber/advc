"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { bootSequence } from "./data";
import { ps1Sound } from "./sound-manager";

interface BootScreenProps {
  onComplete: () => void;
}

type Phase = "white" | "logo" | "text" | "loading" | "done";

export function BootScreen({ onComplete }: BootScreenProps) {
  const [phase, setPhase] = useState<Phase>("white");
  const [bootLines, setBootLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [skipHover, setSkipHover] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    // Phase 1: White flash
    timers.push(setTimeout(() => setPhase("logo"), 800));

    // Phase 2: Sony logo reveal + boot sound
    timers.push(
      setTimeout(() => {
        setPhase("text");
        ps1Sound.play("boot");
      }, 2400)
    );

    // Phase 3: PlayStation text + start loading sequence
    timers.push(
      setTimeout(() => {
        setPhase("loading");
      }, 3600)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  // Loading sequence - reveal boot lines one by one
  useEffect(() => {
    if (phase !== "loading") return;
    let i = 0;
    const interval = setInterval(() => {
      if (i < bootSequence.length) {
        setBootLines((prev) => [...prev, bootSequence[i]]);
        ps1Sound.play("move");
        i++;
        setProgress(Math.round((i / bootSequence.length) * 100));
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setPhase("done");
          ps1Sound.play("confirm");
          setTimeout(onComplete, 600);
        }, 700);
      }
    }, 280);
    return () => clearInterval(interval);
  }, [phase, onComplete]);

  const handleSkip = () => {
    ps1Sound.play("confirm");
    onComplete();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[10000] bg-black flex items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{
        opacity: phase === "done" ? 0 : 1,
      }}
      transition={{ duration: 0.5 }}
    >
      {/* White flash phase */}
      <AnimatePresence>
        {phase === "white" && (
          <motion.div
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0.6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, times: [0, 0.2, 0.7, 1] }}
          />
        )}
      </AnimatePresence>

      {/* Sony Computer Entertainment logo */}
      <AnimatePresence>
        {phase === "logo" && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0, filter: "blur(15px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="text-center"
            >
              <div
                className="text-4xl md:text-6xl font-light tracking-[0.3em] text-white ps1-text-glow-cyan"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                SONY
              </div>
              <div
                className="mt-3 text-[10px] md:text-xs tracking-[0.5em] text-cyan-300/70 uppercase"
              >
                Computer Entertainment Inc.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PlayStation text phase */}
      <AnimatePresence>
        {phase === "text" && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -40, filter: "blur(10px)" }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-center"
            >
              <div
                className="text-5xl md:text-8xl font-black tracking-tight"
                style={{
                  background: "linear-gradient(180deg, #ffffff 0%, #00e5ff 50%, #003791 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: "drop-shadow(0 0 20px rgba(0, 229, 255, 0.4))",
                }}
              >
                PlayStation
              </div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="mt-2 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              />
              <div className="mt-4 text-[10px] md:text-xs tracking-[0.4em] text-cyan-300/60 uppercase">
                NEXUS OS v4.1
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading sequence */}
      <AnimatePresence>
        {phase === "loading" && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-full max-w-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div className="text-xs tracking-[0.3em] text-cyan-300/80 uppercase">
                  System Boot
                </div>
                <div className="text-xs font-mono text-amber-400/90">
                  {progress}%
                </div>
              </div>

              {/* Boot log */}
              <div className="font-mono text-xs md:text-sm space-y-1 min-h-[200px] mb-6">
                <AnimatePresence>
                  {bootLines.map((line, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2 text-cyan-100/80"
                    >
                      <span className="text-amber-400/70">&gt;</span>
                      <span>{line}</span>
                      {i < bootLines.length - 1 && (
                        <span className="text-green-400/70 ml-auto text-[10px]">[OK]</span>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 bg-black/60 border border-cyan-500/30 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 via-amber-400 to-cyan-500"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between text-[10px] text-cyan-300/40 font-mono">
                <span>BIOS v4.1  (C) 1994-1998 SONY</span>
                <span>R3000A @ 33.87MHz</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip button */}
      {phase !== "done" && (
        <button
          onClick={handleSkip}
          onMouseEnter={() => {
            setSkipHover(true);
            ps1Sound.play("hover");
          }}
          onMouseLeave={() => setSkipHover(false)}
          className="absolute bottom-6 right-6 text-[10px] tracking-[0.3em] uppercase text-cyan-300/50 hover:text-cyan-300 transition-colors font-mono"
          aria-label="Skip boot sequence"
        >
          {skipHover ? "[ SKIP > ]" : "[ SKIP ]"}
        </button>
      )}

      {/* Animated scan line sweeping across screen */}
      {phase !== "white" && (
        <motion.div
          className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none"
          initial={{ top: "0%" }}
          animate={{ top: ["0%", "100%", "0%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      )}
    </motion.div>
  );
}
