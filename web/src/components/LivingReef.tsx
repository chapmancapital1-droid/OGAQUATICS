"use client";

import { useEffect, useRef } from "react";

/** Unique canvas reef — caustics + fish silhouettes, no stock aquarium lib */
export function LivingReef() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Fish = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      hue: number;
      phase: number;
    };
    const fish: Fish[] = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: 0.2 + Math.random() * 0.6,
      vx: (Math.random() * 0.0008 + 0.00025) * (Math.random() > 0.5 ? 1 : -1),
      vy: (Math.random() - 0.5) * 0.0003,
      size: 10 + Math.random() * 22,
      hue: 160 + Math.random() * 80,
      phase: Math.random() * Math.PI * 2,
    }));

    const bubbles = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 3,
      s: 0.0004 + Math.random() * 0.0012,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent?.clientWidth || window.innerWidth;
      h = parent?.clientHeight || 480;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const prefersReduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let t = 0;

    const draw = () => {
      t += prefersReduce ? 0 : 1;
      // deep gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#031a2a");
      g.addColorStop(0.45, "#052b3f");
      g.addColorStop(1, "#010b14");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // caustic bands
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(80, 220, 255, ${0.04 + i * 0.01})`;
        ctx.lineWidth = 2;
        for (let x = 0; x <= w; x += 8) {
          const y =
            h * 0.15 +
            i * 18 +
            Math.sin(x * 0.012 + t * 0.02 + i) * 14 +
            Math.cos(x * 0.02 - t * 0.015) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // substrate
      ctx.fillStyle = "#0a1f18";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(
          x,
          h - 40 - Math.sin(x * 0.02) * 12 - Math.cos(x * 0.05) * 8,
        );
      }
      ctx.lineTo(w, h);
      ctx.fill();

      // plants
      for (let i = 0; i < 9; i++) {
        const baseX = (w / 9) * i + 20;
        ctx.strokeStyle = `hsla(${140 + i * 8}, 55%, ${28 + (i % 3) * 6}%, 0.85)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(baseX, h - 30);
        for (let y = 0; y < 90; y += 6) {
          const sway = Math.sin(t * 0.03 + i + y * 0.08) * 8;
          ctx.lineTo(baseX + sway, h - 30 - y);
        }
        ctx.stroke();
      }

      // fish
      for (const f of fish) {
        if (!prefersReduce) {
          f.x += f.vx;
          f.y += f.vy + Math.sin(t * 0.04 + f.phase) * 0.00015;
          if (f.x < -0.05) f.x = 1.05;
          if (f.x > 1.05) f.x = -0.05;
          if (f.y < 0.12 || f.y > 0.85) f.vy *= -1;
        }
        const x = f.x * w;
        const y = f.y * h;
        const dir = f.vx >= 0 ? 1 : -1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir, 1);
        const body = ctx.createLinearGradient(-f.size, 0, f.size, 0);
        body.addColorStop(0, `hsla(${f.hue}, 90%, 55%, 0.95)`);
        body.addColorStop(1, `hsla(${f.hue + 30}, 80%, 45%, 0.9)`);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        // tail
        const flap = Math.sin(t * 0.2 + f.phase) * 0.35;
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.85, 0);
        ctx.lineTo(-f.size * 1.5, -f.size * (0.4 + flap));
        ctx.lineTo(-f.size * 1.5, f.size * (0.4 - flap));
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#041018";
        ctx.beginPath();
        ctx.arc(f.size * 0.45, -f.size * 0.08, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // bubbles
      for (const b of bubbles) {
        if (!prefersReduce) {
          b.y -= b.s;
          if (b.y < -0.02) {
            b.y = 1;
            b.x = Math.random();
          }
        }
        ctx.beginPath();
        ctx.strokeStyle = "rgba(180, 240, 255, 0.35)";
        ctx.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // glass glare
      const glare = ctx.createLinearGradient(0, 0, w * 0.4, h);
      glare.addColorStop(0, "rgba(255,255,255,0.08)");
      glare.addColorStop(0.4, "rgba(255,255,255,0)");
      ctx.fillStyle = glare;
      ctx.fillRect(0, 0, w, h);

      if (!prefersReduce) raf = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="reef-stage" aria-hidden>
      <canvas ref={ref} className="reef-canvas" />
      <div className="reef-frame-chrome">
        <span className="live-pill">
          <i /> Live reef engine
        </span>
        <span>OG Aquatics · depth commerce</span>
      </div>
    </div>
  );
}
