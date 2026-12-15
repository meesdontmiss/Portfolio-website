import React, { useEffect, useRef } from "react";

// Sample a rounded, three-strand lower-case m onto a regular screen of dots.
function createParticles() {
  const mask = document.createElement("canvas");
  mask.width = 820;
  mask.height = 820;
  const brush = mask.getContext("2d");
  brush.translate(415, 407);
  brush.rotate(-0.18);
  brush.transform(1, 0, -0.26, 1, 0, 0);
  brush.lineWidth = 31;
  brush.lineCap = "round";
  for (const offset of [-47, 0, 47]) {
    const radius = 122 + offset;
    for (const center of [-122, 122]) {
      brush.beginPath();
      brush.moveTo(center - radius, 228);
      brush.arc(center, -72, radius, Math.PI, 2 * Math.PI);
      brush.lineTo(center + radius, 228);
      brush.stroke();
    }
  }
  const pixels = brush.getImageData(0, 0, 820, 820).data;
  let seed = 23;
  const sample = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const dots = [];
  for (let y = 0; y < 820; y += 9) {
    for (let x = 0; x < 820; x += 9) {
      if (pixels[(y * 820 + x) * 4 + 3] < 95) continue;
      dots.push({ x, y, r: 3.25 + sample() * 0.65, phase: sample() * 6.28 });
    }
  }
  for (let i = 0; i < 560; i++) {
    const x = sample() * 820;
    const y = sample() * 820;
    if (Math.hypot(x - 410, y - 410) > 408) continue;
    dots.push({
      x,
      y,
      r: 0.7 + sample() ** 2 * 3.8,
      phase: sample() * 6.28,
      dust: true,
    });
  }
  return dots;
}

export default function Monogram() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const dots = createParticles();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame;
    let last = 0;
    const start = performance.now();
    let cursor = null;
    let pointerStrength = 0;
    let hovered = false;
    let pulse = null;
    const gradient = ctx.createLinearGradient(102, 250, 726, 562);
    gradient.addColorStop(0, "#5c81ff");
    gradient.addColorStop(0.36, "#46cfff");
    gradient.addColorStop(0.74, "#53edc7");
    gradient.addColorStop(1, "#bcff97");
    function draw(time) {
      const t = reduced.matches ? 0 : (time - start) / 1000;
      const scroll = Math.min(
        1,
        Math.max(0, scrollY / canvas.parentElement.offsetHeight),
      );
      const scatter = reduced.matches
        ? 0
        : Math.max(0, 1 - t / 1.3) ** 3 + scroll ** 2 * 1.1;
      pointerStrength += ((hovered ? 1 : 0) - pointerStrength) * 0.23;
      if (pulse && time - pulse.time > 1000) pulse = null;
      ctx.clearRect(0, 0, 820, 820);
      ctx.fillStyle = gradient;
      for (const dot of dots) {
        const wave = Math.sin(dot.x * 0.013 + dot.y * 0.008 - t * 1.75);
        const drift = dot.dust ? 18 : 3.5;
        let x = dot.x + wave * drift + scatter * 175 * Math.sin(dot.phase);
        let y =
          dot.y +
          drift * Math.cos(dot.x * 0.01 + t + (dot.dust ? dot.phase : 0)) +
          scatter * 165 * Math.cos(dot.phase);
        if (cursor && pointerStrength > 0.002 && !reduced.matches) {
          const dx = x - cursor.x,
            dy = y - cursor.y;
          const influence =
            Math.exp(-(dx * dx + dy * dy) / 5400) * pointerStrength;
          x += dx * influence * 1.12;
          y += dy * influence * 1.12;
        }
        if (pulse && !reduced.matches) {
          const elapsed = (time - pulse.time) / 1000;
          const dx = x - pulse.x,
            dy = y - pulse.y;
          const distance = Math.hypot(dx, dy) || 1;
          const force =
            Math.exp(-(((distance - elapsed * 760) / 45) ** 2)) *
            (1 - elapsed) *
            44;
          x += (dx * force) / distance;
          y += (dy * force) / distance;
        }
        if (dot.dust) {
          ctx.fillStyle = dot.phase < 3.5 ? "#61ffd3" : "#4aaaff";
          ctx.globalAlpha = 0.48 + 0.38 * Math.sin(t + dot.phase);
        }
        ctx.beginPath();
        ctx.arc(x, y, dot.r * (1 + 0.12 * wave), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function animate(time) {
      if (time - last > 30) {
        draw(time);
        last = time;
      }
      frame = requestAnimationFrame(animate);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      draw(performance.now());
      if (!reduced.matches) frame = requestAnimationFrame(animate);
    }
    const resize = new ResizeObserver(() => {
      const size = Math.ceil(
        canvas.clientWidth * Math.min(devicePixelRatio, 2),
      );
      canvas.width = canvas.height = size;
      ctx.setTransform(size / 820, 0, 0, size / 820, 0, 0);
      refresh();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    function position(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) * 820) / rect.width,
        y: ((event.clientY - rect.top) * 820) / rect.height,
      };
    }
    function move(event) {
      if (reduced.matches || event.pointerType === "touch") return;
      cursor = position(event);
      hovered = true;
    }
    function ripple(event) {
      if (!reduced.matches)
        pulse = { ...position(event), time: performance.now() };
    }
    const leave = () => {
      hovered = false;
    };
    resize.observe(canvas);
    visibility.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", ripple);
    canvas.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", ripple);
      canvas.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return <canvas className="monogram" ref={ref} aria-hidden="true" />;
}
