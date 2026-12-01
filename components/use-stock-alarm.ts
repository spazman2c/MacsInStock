"use client";

import { useCallback, useEffect, useRef } from "react";

type WebkitAudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export function useStockAlarm() {
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => () => {
    if (audio.current) void audio.current.close().catch(() => {});
    audio.current = null;
  }, []);

  return useCallback(async (preview = true) => {
    try {
      const Audio = window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
      if (!Audio) return;
      const context = audio.current ?? new Audio();
      audio.current = context;
      if (context.state === "suspended") await context.resume();
      if (!preview) return;

      const start = context.currentTime + 0.02;
      for (let index = 0; index < 6; index += 1) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const from = start + index * 0.2;
        const to = from + 0.15;
        oscillator.type = index % 2 ? "sawtooth" : "square";
        oscillator.frequency.setValueAtTime(520, from);
        oscillator.frequency.exponentialRampToValueAtTime(1180, to);
        gain.gain.setValueAtTime(0.0001, from);
        gain.gain.exponentialRampToValueAtTime(0.18, from + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, to);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(from);
        oscillator.stop(to + 0.02);
      }
    } catch {
      // Audio restrictions should never interrupt a stock check.
    }
  }, []);
}
