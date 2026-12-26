"use client";

// La voz del asistente: tres hilos de luz que dan la vuelta a un orbe. Quietos
// respiran; cuando habla el asistente se abren, y cuando habla quien llama se
// encogen y tiemblan. Lienzo 2D; se para fuera de pantalla.

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const SIZE = 240;
const THREADS = [
  { color: ["#7f8bff", "#b98bff"], lobes: 3, speed: 0.9, width: 2 },
  { color: ["#b07bff", "#f2a5ee"], lobes: 4, speed: -0.7, width: 1.6 },
  { color: ["#f2a5ee", "#8f9bff"], lobes: 5, speed: 0.55, width: 1.1 },
];

export function VoiceOrb({ speaking }: { speaking: "us" | "caller" | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const who = useRef(speaking);
  useEffect(() => {
    who.current = speaking;
  }, [speaking]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = SIZE * dpr;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let level = 0.25; // cuánto se abren los hilos
    let jitter = 0; // voz de quien llama

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.translate(SIZE / 2, SIZE / 2);
      const R = 66;
      // El orbe, con su resplandor.
      const beat = 1 + level * 0.05 * Math.sin(t * 7);
      const aura = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 1.75);
      aura.addColorStop(0, `rgba(150, 96, 245, ${0.34 + level * 0.3})`);
      aura.addColorStop(1, "rgba(90, 90, 230, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
      const body = ctx.createRadialGradient(-R * 0.32, -R * 0.42, R * 0.05, 0, 0, R * beat);
      body.addColorStop(0, "#f7dcff");
      body.addColorStop(0.24, "#c795fb");
      body.addColorStop(0.62, "#7a55e2");
      body.addColorStop(1, "#322a86");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(0, 0, R * beat, 0, Math.PI * 2);
      ctx.fill();
      // Los hilos.
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      THREADS.forEach(({ color, lobes, speed, width }, k) => {
        const stroke = ctx.createLinearGradient(-R, -R, R, R);
        stroke.addColorStop(0, color[0]);
        stroke.addColorStop(1, color[1]);
        ctx.strokeStyle = stroke;
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2;
          const wave =
            Math.sin(a * lobes + t * speed * 2.2 + k) * (0.6 + 0.4 * Math.sin(t * (4 + k) + a)) * (3 + level * 19) +
            Math.sin(a * (11 + k * 4) - t * 9) * jitter * 4.5;
          const r = R * 1.2 + k * 5 + wave;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = width + 6;
        ctx.stroke();
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = width;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    if (reduced) {
      draw(1.4);
      return;
    }
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const k = Math.min(1, (now - last) / 140);
      last = now;
      const t = now / 1000;
      const us = who.current === "us";
      level += ((us ? 0.55 + 0.45 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1)) : 0.14) - level) * k;
      jitter += ((who.current === "caller" ? 0.6 + 0.4 * Math.sin(t * 6.1) : 0) - jitter) * k;
      draw(t);
    };
    draw(1.4);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="voice-orb" width={SIZE} height={SIZE} aria-hidden="true" />;
}
