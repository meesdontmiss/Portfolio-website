import { SIZE, labels, makeScene, randomStream, surface } from "./heroArt";

const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);
const ease = (n) => smooth(clamp(n));
const circle = Math.PI * 2;
const transition = 980;
const hold = [12500, 7400, 7400, 7400, 7200];

function gradient(ctx, colors) {
  const g = ctx.createLinearGradient(90, 220, 740, 600);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

export function mountHero(hero, canvas, field, onChange, onPause) {
  const playButton = hero.querySelector(".art-play");
  const ctx = canvas.getContext("2d");
  const fx = field.getContext("2d");
  const plate = surface();
  const ink = plate.getContext("2d");
  let fieldPainted = false,
    plateImage = null,
    plateFront = 0;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const rand = randomStream(52);
  const dust = Array.from({ length: 410 }, () => {
    const angle = rand() * circle;
    const r = 100 + rand() * 365;
    return {
      x: 410 + r * Math.cos(angle),
      y: 410 + r * Math.sin(angle),
      phase: rand() * circle,
      radius: 0.45 + rand() ** 2 * 3.7,
    };
  });
  const colors = [
    ["#5386ff", "#44caff", "#59ffd2", "#caff98"],
    ["#fc9979", "#71cfff", "#57d5e1", "#9dffab"],
    ["#6bb8ff", "#73f4d2", "#bcff65", "#ecffbe"],
    ["#62f5cf", "#83dbff", "#ffad73", "#ff7858"],
    ["#8d97ff", "#59a4ff", "#60f2d9", "#ffa683"],
  ];
  const scenes = [];
  const failed = new Set();
  let gradients,
    nextLoad = 0,
    disposed = false;
  let visible = false,
    animation = 0,
    last = 0,
    time = 0,
    lastPaint = -Infinity;
  let index = 0,
    previous = null,
    since = 0,
    desired = null,
    paused = media.matches;
  let x = -1200,
    y = -1200,
    tx = x,
    ty = y,
    power = 0,
    over = false;
  let offsetX = 0,
    offsetY = 0,
    side = 1,
    width = 1,
    height = 1;
  let scroll = 0,
    dirty = true,
    blocked = false,
    hoverArt = false;
  const controller = new AbortController();
  const listen = (el, name, fn) =>
    el.addEventListener(name, fn, { passive: true, signal: controller.signal });

  async function prepare() {
    while (nextLoad < labels.length && !disposed) {
      const number = nextLoad++;
      try {
        const scene = await makeScene(number);
        if (disposed) return;
        scenes[number] = scene;
        wake();
      } catch {
        if (disposed) return;
        failed.add(number);
        if (desired === number) desired = null;
        const control = hero.querySelectorAll(".art-switch [aria-pressed]")[number];
        if (control) control.hidden = true;
        wake();
      }
      if (!number && media.matches && desired === null) break;
    }
  }

  function select(next) {
    if (failed.has(next)) return;
    if (!scenes[next]) {
      desired = next;
      if (nextLoad <= next) prepare();
    } else if (next !== index) {
      previous = media.matches || time - since < transition * 0.48 ? null : scenes[index];
      index = next;
      since = time;
      desired = null;
      onChange(index);
    } else {
      desired = null;
      since = time - 1800;
    }
    wake();
  }
  function advance() {
    for (let i = 1; i < labels.length; i++) {
      const next = (index + i) % labels.length;
      if (!failed.has(next)) {
        select(next);
        break;
      }
    }
  }
  function toggle() {
    paused = !paused;
    over = false;
    if (!paused) {
      since = time - Math.min(time - since, 3550);
      if (nextLoad < labels.length) prepare();
    }
    onPause(paused);
    wake();
  }

  function resize() {
    const box = hero.getBoundingClientRect(),
      rect = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    offsetX = rect.left - box.left;
    offsetY = rect.top - box.top;
    side = rect.width;
    const ratio = Math.min(Math.max(1.5, devicePixelRatio), 2);
    const size = Math.max(1, Math.round(side * ratio));
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    ctx.setTransform(size / SIZE, 0, 0, size / SIZE, 0, 0);
    gradients = colors.map((row) => gradient(ctx, row));
    const scale = Math.min(ratio, 1.5);
    field.width = Math.round(width * scale);
    field.height = Math.round(height * scale);
    fx.setTransform(scale, 0, 0, scale, 0, 0);
    updateScroll();
    if (visible && !blocked && !document.hidden) paint();
  }

  function pointer(e) {
    if (media.matches || !visible || paused || blocked) return;
    if (e.target.closest?.(".art-switch")) {
      leave();
      return;
    }
    const box = hero.getBoundingClientRect();
    tx = e.clientX - box.left;
    ty = e.clientY - box.top;
    if (!over && power < 0.02) {
      x = tx;
      y = ty;
    }
    over = tx >= 0 && ty >= 0 && tx <= width && ty <= height;
    wake();
  }
  function leave() {
    if (!over) return;
    over = false;
    wake();
  }
  function updateScroll() {
    const rect = hero.getBoundingClientRect();
    scroll = media.matches ? 0 : clamp(-rect.top / Math.min(height, innerHeight));
    hero.style.setProperty("--drift", String(scroll));
    if (visible) wake();
  }

  // Hover softens into a wider field behind the text, independent of the artwork.
  function background() {
    // The static grid lives in CSS. Only clear a frame that had an overlay.
    if (fieldPainted) fx.clearRect(0, 0, width, height);
    fieldPainted = !media.matches && power > 0.01;
    if (!fieldPainted) return;
    const pitch = 32;
    const radius = Math.min(190, Math.max(102, width * 0.13));
    const glow = fx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, "#3fdcca1b");
    glow.addColorStop(1, "#2195cc00");
    fx.fillStyle = glow;
    fx.globalAlpha = power;
    fx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    fx.fillStyle = "#61ddea";
    for (let b = pitch / 2; b < height; b += pitch) {
      if (Math.abs(b - y) > radius) continue;
      for (let a = pitch / 2; a < width; a += pitch) {
        if (Math.abs(a - x) > radius) continue;
        const strength = ease(1 - Math.hypot(a - x, b - y) / radius) * power;
        if (strength < 0.01) continue;
        fx.globalAlpha = 0.6 * strength;
        fx.beginPath();
        fx.arc(a, b, 1 + strength * 1.8, 0, circle);
        fx.fill();
      }
    }
    fx.globalAlpha = 1;
  }

  // The upper half resolves to real artwork first. A soft aperture under the
  // pointer independently develops the print, even while the wipe is traveling.
  function photo(scene, front, lens, px, py) {
    const brushRadius = 149;
    if (px < -brushRadius || py < -brushRadius || px > SIZE + brushRadius || py > SIZE + brushRadius)
      lens = 0;
    if (!scene.image || (front <= 0 && lens <= 0)) return;
    // Once the wipe settles, reuse the existing mask until the image, wipe
    // or pointer changes. Keep the moving dots on their own draw path.
    if (lens <= 0.01 && plateImage === scene.image && plateFront === front) {
      ctx.drawImage(plate, 0, 0);
      return;
    }
    plateImage = lens > 0.01 ? null : scene.image;
    plateFront = front;
    ink.clearRect(0, 0, SIZE, SIZE);
    const mask = ink.createLinearGradient(0, front - 145, 0, front + 68);
    mask.addColorStop(0, "#fff");
    mask.addColorStop(0.46, "#ffffffe0");
    mask.addColorStop(1, "#fff0");
    ink.fillStyle = mask;
    ink.fillRect(0, 0, SIZE, SIZE);
    if (lens > 0.01) {
      const brush = ink.createRadialGradient(px, py, 35, px, py, brushRadius);
      brush.addColorStop(0, "white");
      brush.addColorStop(1, "#fff0");
      ink.globalAlpha = lens;
      ink.fillStyle = brush;
      ink.fillRect(px - 150, py - 150, 300, 300);
      ink.globalAlpha = 1;
    }
    ink.globalCompositeOperation = "source-in";
    ink.drawImage(scene.image, 0, 0);
    ink.globalCompositeOperation = "source-over";
    ctx.drawImage(plate, 0, 0);
  }

  function paint() {
    if (!scenes[index] || !side) return;
    const t = time / 1000;
    const age = time - since;
    const mix = media.matches ? 1 : clamp(age / (index === 0 && !previous ? 920 : transition));
    if (mix >= 1) previous = null;
    const px = ((x - offsetX) * SIZE) / side,
      py = ((y - offsetY) * SIZE) / side;
    const fade = ease((scroll - (width < 721 ? 0.48 : 0.09)) / 0.6);

    const lens = power * (1 - fade) * ease((mix - 0.72) / 0.28);
    const reveal = media.matches ? 1 : ease((age - 720) / 810);
    const front = -100 + 864 * reveal * (1 - fade);
    background();
    playButton.style.setProperty("--progress", clamp(age / hold[index]).toFixed(3));
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    const tiltX = ((px - 410) / 410) * power,
      tiltY = ((py - 410) / 410) * power;
    ctx.translate(clamp(tiltX * 0.5 + 0.5) * 20 - 10, clamp(tiltY * 0.5 + 0.5) * 18 - 9);
    ctx.globalAlpha = 1 - fade;
    const current = scenes[index];
    if (previous?.image && mix < 0.38) photo(previous, 764 - 900 * ease(mix / 0.38), 0, px, py);
    if (current.image) photo(current, front, lens, px, py);
    function print(scene, outgoing) {
      ctx.fillStyle = gradients[scene.index];
      ctx.beginPath();
      for (const dot of scene.dots) {
        const { x: u, y: v, noise } = dot;
        const edge = (1 - v / SIZE) * 0.51 + noise * 0.105 + Math.sin(u * 0.012) * 0.05;
        const progress = ease((mix * 1.52 - edge - (outgoing ? 0 : 0.38)) / 0.44);
        const weight = outgoing ? 1 - progress : progress;
        if (weight < 0.01) continue;
        let radius = dot.r;
        const dx = u - px,
          dy = v - py;
        const distance = dx * dx + dy * dy;
        const hover = distance < 22500 ? ease(1 - Math.sqrt(distance) / 150) * power : 0;
        if (scene.image) {
          const band = outgoing ? 764 - 900 * ease(mix / 0.38) : front;
          const exposed = ease((band + 68 - v + noise * 25) / 204);
          const exposure = Math.max(exposed, outgoing ? 0 : hover * lens);
          radius *= 1 - exposure;
          // Reprint the edge of the pointer's aperture on the developed image.
          if (!outgoing && hover > 0) radius += exposed * lens * hover * (1 - hover) * 5.4;
          if (radius < 0.14) continue;
        }
        const drift = Math.sin(u * 0.013 + v * 0.007 - t * 1.7);
        const spread = (1 - weight) * 110 + fade * 177;
        let a = u + dot.dx * spread,
          b = v + dot.dy * spread;
        if (!media.matches) {
          a += drift * 1.38;
          b += Math.cos(t + u * 0.015) * 1.35;
          radius *= 1 + drift * 0.065 + hover * 0.61;
          if (hover) {
            a += dx * hover * 0.28;
            b += dy * hover * 0.28;
          }
        }
        radius *= weight;
        ctx.moveTo(a + radius, b);
        ctx.arc(a, b, radius, 0, circle);
      }
      ctx.fill();
    }
    if (previous) print(previous, true);
    print(current, false);
    ctx.restore();
    ctx.globalCompositeOperation = "destination-over";
    if (!media.matches) {
      for (const d of dust) {
        const a = d.x + Math.cos(t * 0.6 + d.phase) * 21,
          b = d.y + Math.sin(t * 0.72 + d.phase) * 18;
        const rim = clamp(Math.min(a, b, SIZE - a, SIZE - b) / 68);
        const local = power * ease(1 - Math.hypot(a - px, b - py) / 120);
        ctx.globalAlpha = (0.42 + 0.34 * Math.sin(t + d.phase)) * rim * (1 - fade);
        ctx.fillStyle = d.phase < 3.14 ? "#65ffd4" : "#5da9ff";
        ctx.beginPath();
        ctx.arc(a, b, d.radius * (1 + local), 0, circle);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    animation = 0;
    if (disposed || blocked || !visible || document.hidden) return;
    const dt = last ? Math.min(250, now - last) : 16;
    last = now;
    if (desired !== null && scenes[desired]) select(desired);
    const settling = time - since < (index === 0 ? transition : 1580);
    if (!media.matches && (!paused || settling)) {
      time += dt;
      if (hoverArt && !settling) since += dt;
    }
    if (!paused && !media.matches && time - since > hold[index] && desired === null) advance();
    const k = 1 - Math.exp(-dt / 83);
    x += (tx - x) * k;
    y += (ty - y) * k;
    power += ((over ? 1 : 0) - power) * k;
    const moving = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs((over ? 1 : 0) - power) * 145 > 0.2;
    if (dirty || now - lastPaint >= (moving ? 14 : 30)) {
      dirty = false;
      paint();
      lastPaint = now;
    }
    if (!media.matches && (!paused || settling || moving)) queue();
  }
  function queue() {
    if (!disposed && !blocked && visible && !document.hidden && !animation)
      animation = requestAnimationFrame(tick);
  }
  function wake() {
    dirty = true;
    queue();
  }
  function visibility() {
    last = 0;
    if (blocked || !visible || document.hidden) {
      cancelAnimationFrame(animation);
      animation = 0;
    } else wake();
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) updateScroll();
    visibility();
  });
  const resizeObserver = new ResizeObserver(resize);
  viewport.observe(canvas);
  resizeObserver.observe(hero);
  resizeObserver.observe(canvas);
  listen(hero, "pointermove", (e) => {
    if (e.pointerType !== "touch") pointer(e);
  });
  listen(hero, "pointerleave", leave);
  listen(window, "blur", leave);
  const art = canvas.parentElement;
  listen(art, "pointerenter", (e) => {
    if (e.pointerType === "mouse") hoverArt = true;
  });
  listen(art, "pointerleave", () => {
    hoverArt = false;
    leave();
  });
  listen(art, "focus", () => {
    hoverArt = true;
  });
  listen(art, "blur", () => {
    hoverArt = false;
  });
  listen(window, "scroll", () => {
    if (visible) updateScroll();
  });
  listen(document, "visibilitychange", visibility);
  listen(art, "pointerdown", pointer);
  listen(art, "pointerup", (e) => {
    if (e.pointerType === "touch") leave();
  });
  listen(art, "pointercancel", leave);
  listen(media, "change", () => {
    over = false;
    power = 0;
    previous = null;
    paused = media.matches;
    onPause(paused);
    if (!paused && nextLoad < labels.length) prepare();
    updateScroll();
  });
  resize();
  prepare();
  return {
    select,
    advance,
    toggle,
    block(value) {
      blocked = value;
      visibility();
    },
    destroy() {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(animation);
      viewport.disconnect();
      resizeObserver.disconnect();
    },
  };
}
