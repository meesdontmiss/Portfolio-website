import React, { useEffect, useRef, useState } from "react";

const clamp = (n) => Math.min(1, Math.max(-1, n));

// BOSS keeps an eye on the cursor. Without 3D or with reduced motion he stays a still.
export default function BossWatch() {
  const figure = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let head;
    let gone = false;
    let visible = false;
    let asked = false;
    let idle;
    const point = { x: innerWidth / 2, y: innerHeight / 2 };

    function aim() {
      if (!head || !visible) return;
      const r = figure.current.getBoundingClientRect();
      const x = point.x - (r.left + r.width / 2);
      const y = point.y - (r.top + r.height * 0.255);
      // The full turn is reached by the far edge of the screen on either side.
      head.look(clamp(x / Math.max(320, innerWidth * 0.55)), clamp(y / Math.max(260, innerHeight * 0.6)));
    }
    function wander() {
      clearTimeout(idle);
      idle = setTimeout(function look() {
        point.x = innerWidth * (0.1 + 0.8 * Math.random());
        point.y = innerHeight * (0.15 + 0.7 * Math.random());
        aim();
        idle = setTimeout(look, 1800 + Math.random() * 1800);
      }, 1200);
    }
    function move(e) {
      point.x = e.clientX;
      point.y = e.clientY;
      if (e.pointerType === "touch") wander();
      aim();
    }
    async function load() {
      asked = true;
      try {
        const { bossHead } = await import("./bossHead");
        if (gone) return;
        head = bossHead(canvas.current);
        setLive(true);
        head.play(visible && !document.hidden);
        aim();
      } catch {
        // The still picture stays.
      }
    }
    const near = new IntersectionObserver(([e]) => e.isIntersecting && !asked && load(), { rootMargin: "70% 0px" });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      head?.play(visible && !document.hidden);
      aim();
      if (visible && matchMedia("(hover: none)").matches) wander();
      else clearTimeout(idle);
    });
    const hidden = () => head?.play(visible && !document.hidden);
    const press = (e) => {
      move(e);
      head?.blink();
    };
    near.observe(figure.current);
    seen.observe(figure.current);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", press, { passive: true });
    addEventListener("scroll", aim, { passive: true });
    document.addEventListener("visibilitychange", hidden);
    return () => {
      gone = true;
      clearTimeout(idle);
      near.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
      removeEventListener("scroll", aim);
      document.removeEventListener("visibilitychange", hidden);
      head?.dispose();
    };
  }, []);
  return (
    <div className="boss-watch" ref={figure} data-live={live} aria-hidden="true">
      <img src={live ? "/film/boss-desk.webp" : "/film/boss-desk-front.webp"} width="1008" height="1208" alt="" loading="lazy" />
      <canvas ref={canvas} />
    </div>
  );
}
