// All four scenes use the same coordinate system so the print grid stays registered.
export const SIZE = 820;
export const PITCH = 8;
export const labels = ["Monogram", "Foundry", "Satforge", "Chicago"];

export function surface(size = SIZE) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas;
}

export function randomStream(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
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
  image.src = "/hero/" + name + ".webp";
  await image.decode();
  return image;
}

async function foundry(c) {
  const covers = await Promise.all(["afterlight", "orbital-bloom", "tidal-echo"].map(name => load(name + "-case")));
  const poses = [[244,445,-.29,290], [581,434,.24,292], [411,387,-.045,331]];
  c.translate(410,410);
  c.scale(.91,.91);
  c.translate(-410,-410);
  for (const [i, cover] of covers.entries()) {
    const [x,y,a,w] = poses[i], h = w*cover.height/cover.width;
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.shadowColor = "rgba(0,9,18,.8)";
    c.shadowBlur = 20;
    c.shadowOffsetY = 13;
    c.drawImage(cover,-w/2,-h/2,w,h);
    c.restore();
  }
}

async function satforge(c) {
  const machine = await load("hardware");
  c.translate(410,413);
  c.rotate(-.095);
  c.scale(.705,.705);
  c.translate(-1034,-514);
  // Follow the silhouette so that the room around the product remains transparent.
  const outline = new Path2D("M575 395 Q576 375 602 375 L679 371 V292 L890 269 L969 278 Q1054 215 1159 232 Q1255 240 1300 320 L1417 350 V400 L1482 407 Q1498 409 1498 427 L1498 716 Q1498 729 1480 730 L973 812 L885 808 L592 774 Q576 770 576 747 Z M1055 288 L1228 310 Q1145 241 1055 288 Z");
  c.clip(outline,"evenodd");
  c.drawImage(machine, 0, 0);
}

// A small, original lakefront print. The building and reflection patterns are
// deterministic so the halftone and the sharp layer stay aligned on every visit.
function chicago(c) {
  const rand = randomStream(141);
  const sky = c.createLinearGradient(0,100,0,540);
  ["#192f6d","#2868bf","#2fbdcf","#ffb37f"].forEach((color,i)=>sky.addColorStop(i/3,color));
  c.beginPath();
  c.arc(416,402,307,0,Math.PI*2);
  c.clip();
  c.fillStyle=sky;
  c.fillRect(0,0,SIZE,SIZE);
  for (let i=0;i<144;i++) {
    c.fillStyle="rgba(188,255,255,.75)";
    c.fillRect(rand()*SIZE,rand()*399,rand()*2+1,1.8);
  }
  c.beginPath();
  c.arc(526,292,74,0,Math.PI*2);
  c.fillStyle="#ffdfae";
  c.fill();
  function block(x,y,w,shade) {
    c.fillStyle=shade;
    c.fillRect(x,y,w,540-y);
    c.fillStyle="rgba(110,221,255,.38)";
    c.fillRect(x,y,w,2);
    c.fillRect(x+w-3,y,3,540-y);
    for(let j=y+8;j<533;j+=9) {
      for(let i=x+4;i<x+w-4;i+=7) {
        if(rand()<.36) continue;
        c.fillStyle=rand()>.71?"#ffd79a":"#4389aa";
        c.fillRect(i,j,3,4);
      }
    }
  }
  for(let x=70;x<750;x+=22) block(x,335+rand()*100,35,"#20537c");
  block(230,306,57,"#0d3156");
  block(261,252,47,"#122347");
  block(284,193,39,"#0b1833");
  c.fillStyle="#122447";
  for(const x of [290,314]) c.fillRect(x,125,3,72);
  block(362,306,40,"#132b48");
  block(370,288,25,"#152c49");
  block(443,314,44,"#103054");
  block(453,292,24,"#142d55");
  block(579,286,48,"#102644");
  c.fillStyle="#112541";
  for(const x of [584,617]) c.fillRect(x,224,3,65);
  for(let x=64;x<730;x+=31) block(x,399+rand()*95,36,"#0a1b34");
  c.fillStyle="#164677";
  c.fillRect(0,540,SIZE,280);
  for(let i=0;i<510;i++) {
    const y=rand()*171;
    c.fillStyle=["#7fd8eb","#2876af","#091c3b","#2a8198","#ffc989"][i%5];
    c.globalAlpha=.25+rand()*.65;
    c.fillRect(95+rand()*590,540+y,rand()*46,1+rand()*3);
  }
}

export async function makeScene(index) {
  const image = surface();
  const c = image.getContext("2d");
  await [mark, foundry, satforge, chicago][index](c);
  const grid = Math.floor(SIZE / PITCH);
  const sample = surface(grid);
  const small = sample.getContext("2d");
  small.imageSmoothingQuality = "high";
  small.drawImage(image, 0, 0, grid, grid);
  const pixels = small.getImageData(0, 0, grid, grid).data;
  const dots = [];
  const rand = randomStream(67);
  for (let i=0; i<grid*grid; i++) {
    const a = pixels[i*4+3] / 255;
    if (a < .2) continue;
    const x = (i%grid+.5)*SIZE/grid;
    const y = (Math.floor(i/grid)+.5)*SIZE/grid;
    const light = (pixels[i*4]*.25+pixels[i*4+1]*.58+pixels[i*4+2]*.17)/255;
    const r = index ? .8+Math.sqrt(light)*3.58 : 3.02+rand()*.23;
    const phase = rand()*Math.PI*2;
    dots.push({x,y,r:r*Math.sqrt(a), dx:Math.sin(phase),dy:Math.cos(phase),noise:rand()});
  }
  return { image: index ? image : null, dots, index };
}
