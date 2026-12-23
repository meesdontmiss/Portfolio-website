// All five scenes use the same coordinate system so the print grid stays registered.
export const SIZE = 820;
export const PITCH = 8;
export const labels = ["Monogram", "BOSS", "Vesta", "Nightcrew", "Chicago"];

export function surface(size = SIZE) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas;
}

export function randomStream(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function mark(c) {
  c.translate(410, 414);
  c.rotate(-0.22);
  c.transform(1, 0, -0.38, 1, 0, 0);
  c.lineWidth = 32;
  c.lineCap = "round";
  c.strokeStyle = "#fff";
  for (const radius of [76, 128, 180]) {
    for (const center of [-128, 128]) {
      c.beginPath();
      c.moveTo(center - radius, 240);
      c.arc(center, -72, radius, Math.PI, 2 * Math.PI);
      c.lineTo(center + radius, 240);
      c.stroke();
    }
  }
}

async function load(name) {
  const image = new Image();
  image.decoding = "async";
  image.src = "/" + name + ".webp";
  await image.decode();
  return image;
}

async function boss(c) {
  const body = await load("film/boss-cutout");
  c.drawImage(body, 112, 53, 596, 744);
  const fade = c.createLinearGradient(0, 570, 0, 796);
  fade.addColorStop(0, "white");
  fade.addColorStop(1, "transparent");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = fade;
  c.fillRect(0, 0, SIZE, SIZE);
}

async function vesta(c) {
  const world = await load("work/vesta");
  // Cut a three-dimensional tile from the isometric map, clear of the HUD.
  const face = new Path2D("M24 391 410 130 796 391 410 652Z");
  for (let i = 54; i > 0; i--) {
    c.setTransform(1, 0, 0, 1, 0, i);
    c.fillStyle = i < 9 ? "#81ad41" : "#203a30";
    c.fill(face);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.save();
  c.clip(face);
  c.drawImage(world, 184, 58, 962, 747, 18, 90, 800, 620);
  c.restore();
  c.fillStyle = "#050f2299";
  c.fill(new Path2D("M410 653 796 391 796 445 410 706Z"));
}

async function nightcrew(c) {
  const stag = await load("night-stag");
  c.drawImage(stag, -16, 124, 852, 568);
  c.translate(410, 408);
  c.scale(1, 0.67);
  const edge = c.createRadialGradient(0, 0, 264, 0, 0, 428);
  edge.addColorStop(0, "white");
  edge.addColorStop(1, "transparent");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = edge;
  c.fillRect(-410, -430, 820, 860);
}

// A small, original lakefront print. The building and reflection patterns are
// deterministic so the halftone and the sharp layer stay aligned on every visit.
function chicago(c) {
  const rand = randomStream(141);
  const sky = c.createLinearGradient(0, 100, 0, 540);
  ["#192f6d", "#2868bf", "#2fbdcf", "#ffb37f"].forEach((color, i) => sky.addColorStop(i / 3, color));
  c.beginPath();
  c.arc(416, 402, 307, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = sky;
  c.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 144; i++) {
    c.fillStyle = "rgba(188,255,255,.75)";
    c.fillRect(rand() * SIZE, rand() * 399, rand() * 2 + 1, 1.8);
  }
  c.beginPath();
  c.arc(526, 292, 74, 0, Math.PI * 2);
  c.fillStyle = "#ffdfae";
  c.fill();
  function block(x, y, w, shade) {
    c.fillStyle = shade;
    c.fillRect(x, y, w, 540 - y);
    c.fillStyle = "rgba(110,221,255,.38)";
    c.fillRect(x, y, w, 2);
    c.fillRect(x + w - 3, y, 3, 540 - y);
    for (let j = y + 8; j < 533; j += 9) {
      for (let i = x + 4; i < x + w - 4; i += 7) {
        if (rand() < 0.36) continue;
        c.fillStyle = rand() > 0.71 ? "#ffd79a" : "#4389aa";
        c.fillRect(i, j, 3, 4);
      }
    }
  }
  for (let x = 70; x < 750; x += 22) block(x, 335 + rand() * 100, 35, "#20537c");
  block(230, 306, 57, "#0d3156");
  block(261, 252, 47, "#122347");
  block(284, 193, 39, "#0b1833");
  c.fillStyle = "#122447";
  for (const x of [290, 314]) c.fillRect(x, 125, 3, 72);
  block(362, 306, 40, "#132b48");
  block(370, 288, 25, "#152c49");
  block(443, 314, 44, "#103054");
  block(453, 292, 24, "#142d55");
  block(579, 286, 48, "#102644");
  c.fillStyle = "#112541";
  for (const x of [584, 617]) c.fillRect(x, 224, 3, 65);
  for (let x = 64; x < 730; x += 31) block(x, 399 + rand() * 95, 36, "#0a1b34");
  c.fillStyle = "#164677";
  c.fillRect(0, 540, SIZE, 280);
  for (let i = 0; i < 510; i++) {
    const y = rand() * 171;
    c.fillStyle = ["#7fd8eb", "#2876af", "#091c3b", "#2a8198", "#ffc989"][i % 5];
    c.globalAlpha = 0.25 + rand() * 0.65;
    c.fillRect(95 + rand() * 590, 540 + y, rand() * 46, 1 + rand() * 3);
  }
}

export async function makeScene(index) {
  const image = surface();
  const c = image.getContext("2d");
  await [mark, boss, vesta, nightcrew, chicago][index](c);
  const grid = Math.floor(SIZE / PITCH);
  const sample = surface(grid);
  const small = sample.getContext("2d");
  small.imageSmoothingQuality = "high";
  small.drawImage(image, 0, 0, grid, grid);
  const pixels = small.getImageData(0, 0, grid, grid).data;
  const dots = [];
  const rand = randomStream(67);
  for (let i = 0; i < grid * grid; i++) {
    const a = pixels[i * 4 + 3] / 255;
    if (a < 0.2) continue;
    const x = (((i % grid) + 0.5) * SIZE) / grid;
    const y = ((Math.floor(i / grid) + 0.5) * SIZE) / grid;
    const light = (pixels[i * 4] * 0.25 + pixels[i * 4 + 1] * 0.58 + pixels[i * 4 + 2] * 0.17) / 255;
    const r = index ? 0.8 + Math.sqrt(light) * 3.58 : 3.02 + rand() * 0.23;
    const phase = rand() * Math.PI * 2;
    dots.push({ x, y, r: r * Math.sqrt(a), dx: Math.sin(phase), dy: Math.cos(phase), noise: rand() });
  }
  return { image: index ? image : null, dots, index };
}
