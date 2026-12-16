import { SIZE, labels, makeScene, randomStream, surface } from "./heroArt";

const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => n*n*(3-2*n);
const ease = n => smooth(clamp(n));
const circle = Math.PI*2;
const transition = 1320;
const hold = [5400,7800,7200,7000];

function gradient(ctx, colors) {
  const g = ctx.createLinearGradient(90,220,740,600);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

export function mountHero(hero, canvas, field, onChange, onPause) {
  const ctx = canvas.getContext("2d");
  const fx = field.getContext("2d");
  const plate = surface();
  const ink = plate.getContext("2d");
  let fieldPainted=false, plateImage=null, plateFront=0;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const rand = randomStream(52);
  const dust = Array.from({length:410}, () => {
    const angle=rand()*circle;
    const r=100+rand()*365;
    return {x:410+r*Math.cos(angle), y:410+r*Math.sin(angle),
      phase:rand()*circle, radius:.45+rand()**2*3.7};
  });
  const colors = [
    ["#577bff","#44caff","#58efc8","#c2ff96"],
    ["#fc9979","#71cfff","#57d5e1","#9dffab"],
    ["#62f5cf","#83dbff","#ffad73","#ff7858"],
    ["#8d97ff","#59a4ff","#60f2d9","#ffa683"]
  ];
  const scenes = [];
  const failed = new Set();
  let gradients, nextLoad=0, disposed=false;
  let visible=false, animation=0, last=0, time=0, lastPaint=-Infinity;
  let index=0, previous=null, since=0, desired=null, paused=media.matches;
  let x=-1200,y=-1200,tx=x,ty=y,power=0,over=false;
  let offsetX=0,offsetY=0,side=1,width=1,height=1;
  let pulse=null, scroll=0, dirty=true, previewTimer;
  const controller = new AbortController();
  const listen = (el, name, fn) => el.addEventListener(name,fn,{passive:true,signal:controller.signal});

  async function prepare() {
    while(nextLoad<labels.length && !disposed) {
      const number=nextLoad++;
      try {
        const scene=await makeScene(number);
        if(disposed) return;
        scenes[number]=scene;
        wake();
      } catch {
        if(disposed) return;
        failed.add(number);
        if(desired===number) desired=null;
        const control=hero.querySelectorAll(".art-switch [aria-pressed]")[number];
        if(control) control.hidden=true;
        wake();
      }
      if(!number && media.matches && desired===null) break;
    }
  }

  function select(next) {
    clearTimeout(previewTimer);
    if(failed.has(next)) return;
    if(!scenes[next]) {
      desired=next;
      if(nextLoad<=next) prepare();
    } else if(next!==index) {
      previous=media.matches || time-since<transition*.48 ? null : scenes[index];
      index=next;
      since=time;
      desired=null;
      onChange(index);
    } else desired=null;
    wake();
  }
  function preview(next) {
    clearTimeout(previewTimer);
    if(media.matches || paused || next===index) return;
    previewTimer=setTimeout(()=>select(next),145);
  }
  function advance() {
    for(let i=1;i<labels.length;i++) {
      const next=(index+i)%labels.length;
      if(!failed.has(next)) {select(next);break;}
    }
  }
  function toggle() {
    paused=!paused;
    if(!paused) {
      since=time-Math.min(time-since,3550);
      if(nextLoad<labels.length) prepare();
    }
    onPause(paused);
    wake();
  }

  function resize() {
    const box=hero.getBoundingClientRect(), rect=canvas.getBoundingClientRect();
    width=box.width; height=box.height;
    offsetX=rect.left-box.left; offsetY=rect.top-box.top; side=rect.width;
    const ratio=Math.min(devicePixelRatio,2);
    const size=Math.max(1,Math.round(side*ratio));
    if(canvas.width!==size || canvas.height!==size) canvas.width=canvas.height=size;
    ctx.setTransform(size/SIZE,0,0,size/SIZE,0,0);
    gradients=colors.map(row=>gradient(ctx,row));
    const scale=Math.min(ratio,1.5);
    field.width=Math.round(width*scale);
    field.height=Math.round(height*scale);
    fx.setTransform(scale,0,0,scale,0,0);
    updateScroll();
    if(visible) paint();
  }

  function pointer(e) {
    if(media.matches || !visible) return;
    if(e.target.closest?.(".art-switch")) {
      leave();
      return;
    }
    const box=hero.getBoundingClientRect();
    tx=e.clientX-box.left; ty=e.clientY-box.top;
    if(!over && power<.02) { x=tx; y=ty; }
    over=tx>=0 && ty>=0 && tx<=width && ty<=height;
    wake();
  }
  function leave() {
    if(!over) return;
    over=false;
    wake();
  }
  function updateScroll() {
    const rect=hero.getBoundingClientRect();
    scroll=media.matches ? 0 : clamp(-rect.top/Math.min(height,innerHeight));
    hero.style.setProperty("--print-fade",String(1-ease((scroll-.09)/.44)));
    hero.style.setProperty("--print-radius",(6.5-6.5*ease((scroll-.028)/.4))+"px");
    wake();
  }

  // Hover softens into a wider field behind the text, independent of the artwork.
  function background(t) {
    // The static grid lives in CSS. Only clear a frame that had an overlay.
    if(fieldPainted) fx.clearRect(0,0,width,height);
    fieldPainted=!media.matches && (power>.01 || scroll>.01);
    if(!fieldPainted) return;
    const pitch=width<=760?24:32;
    const radius=Math.min(190,Math.max(102,width*.13));
    if(power>.01) {
      const glow=fx.createRadialGradient(x,y,0,x,y,radius);
      glow.addColorStop(0,"#3fdcca1b"); glow.addColorStop(1,"#2195cc00");
      fx.fillStyle=glow; fx.globalAlpha=power;
      fx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    const wave=scroll*height*1.85;
    const tideStrength=ease(scroll*15);
    // At the top of the page the only active dots are inside the lens.
    for(let b=pitch/2;b<height;b+=pitch) {
      if(!tideStrength && Math.abs(b-y)>radius) continue;
      for(let a=pitch/2;a<width;a+=pitch) {
        if(!tideStrength && Math.abs(a-x)>radius) continue;
        const glow=ease(1-Math.hypot(a-x,b-y)/radius)*power;
        const tide=tideStrength && ease(1-Math.abs(height-b-wave+Math.sin(a/110)*28)/120)*tideStrength;
        const strength=Math.max(glow,tide);
        if(strength<.01) continue;
        fx.globalAlpha=.64*strength;
        fx.fillStyle=(a+b)%(pitch*3)===0?"#8ffaa9":"#57cbfa";
        fx.beginPath();
        fx.arc(a,b,1+strength*(2.2+Math.sin(t*3+(a+b)*.03)*.7),0,circle);
        fx.fill();
      }
    }
    fx.globalAlpha=1;
  }

  // The upper half resolves to real artwork first. A soft aperture under the
  // pointer independently develops the print, even while the wipe is traveling.
  function photo(scene,front,lens,px,py) {
    const brushRadius=149;
    if(px < -brushRadius || py < -brushRadius ||
       px > SIZE+brushRadius || py > SIZE+brushRadius) lens=0;
    if(!scene.image || (front<=0 && lens<=0)) return;
    // Once the wipe settles, reuse the existing mask until the image, wipe
    // or pointer changes. Keep the moving dots on their own draw path.
    if(lens<=.01 && plateImage===scene.image && plateFront===front) {
      ctx.drawImage(plate,0,0);
      return;
    }
    plateImage=lens>.01 ? null : scene.image;
    plateFront=front;
    ink.clearRect(0,0,SIZE,SIZE);
    const mask=ink.createLinearGradient(0,front-145,0,front+68);
    mask.addColorStop(0,"#fff"); mask.addColorStop(.46,"#ffffffe0"); mask.addColorStop(1,"#fff0");
    ink.fillStyle=mask;
    ink.fillRect(0,0,SIZE,SIZE);
    if(lens>.01) {
      const brush=ink.createRadialGradient(px,py,35,px,py,brushRadius);
      brush.addColorStop(0,"white"); brush.addColorStop(1,"#fff0");
      ink.globalAlpha=lens;
      ink.fillStyle=brush;
      ink.fillRect(px-150,py-150,300,300);
      ink.globalAlpha=1;
    }
    ink.globalCompositeOperation="source-in";
    ink.drawImage(scene.image,0,0);
    ink.globalCompositeOperation="source-over";
    ctx.drawImage(plate,0,0);
  }

  function paint() {
    if(!scenes[index] || !side) return;
    const t=time/1000;
    const age=time-since;
    const mix=media.matches?1:clamp(age/(index===0 && !previous ? 920 : transition));
    if(mix>=1) previous=null;
    const px=(x-offsetX)*SIZE/side,py=(y-offsetY)*SIZE/side;
    const fade=ease((scroll-.02)/.53);
    const dissolve=ease((scroll-.01)/.33);
    const lens=power*(1-dissolve)*ease((mix-.72)/.28);
    const reveal=media.matches ? 1 : ease((age-1590)/1670);
    const front=-100+702*reveal*(1-dissolve);
    const pulseAge=pulse?(time-pulse.t)/920:2;
    if(pulseAge>=1) pulse=null;
    background(t);
    ctx.clearRect(0,0,SIZE,SIZE);
    ctx.globalAlpha=1-fade;
    const current=scenes[index];
    if(previous?.image && mix<.38) photo(previous,602-730*ease(mix/.38),0,px,py);
    if(current.image) photo(current,front,lens,px,py);
    function print(scene,outgoing) {
      ctx.fillStyle=gradients[scene.index];
      ctx.beginPath();
      for(const dot of scene.dots) {
        const {x:u,y:v,noise}=dot;
        const edge=(1-v/SIZE)*.51+noise*.105+Math.sin(u*.012)*.05;
        const progress=ease((mix*1.52-edge-(outgoing?0:.38))/.44);
        const weight=outgoing ? 1-progress : progress;
        if(weight<.01) continue;
        let radius=dot.r;
        const dx=u-px,dy=v-py;
        const distance=dx*dx+dy*dy;
        const hover=distance<22500 ? ease(1-Math.sqrt(distance)/150)*power : 0;
        if(scene.image) {
          const band=outgoing?602-730*ease(mix/.38):front;
          const exposed=ease((band+68-v+noise*25)/204);
          const exposure=Math.max(exposed,outgoing?0:hover*lens);
          radius*=1-exposure;
          // Reprint the edge of the pointer's aperture on the developed image.
          if(!outgoing && hover>0) radius+=exposed*lens*hover*(1-hover)*5.4;
          if(radius<.14) continue;
        }
        const drift=Math.sin(u*.013+v*.007-t*1.7);
        const spread=(1-weight)*110+fade*177;
        let a=u+dot.dx*spread,b=v+dot.dy*spread;
        if(!media.matches) {
          a+=drift*1.38; b+=Math.cos(t+u*.015)*1.35;
          radius*=1+drift*.065+hover*.61;
          if(hover) { a+=dx*hover*.28; b+=dy*hover*.28; }
          if(pulse) {
            const sx=u-pulse.x, sy=v-pulse.y;
            const d=Math.hypot(sx,sy)||1;
            const push=ease(1-Math.abs(d-pulseAge*800)/72)*(1-pulseAge)*52/d;
            a+=sx*push; b+=sy*push;
          }
        }
        radius*=weight;
        ctx.moveTo(a+radius,b);
        ctx.arc(a,b,radius,0,circle);
      }
      ctx.fill();
    }
    if(previous) print(previous,true);
    print(current,false);
    if(!media.matches) {
      for(const d of dust) {
        const a=d.x+Math.cos(t*.6+d.phase)*21,b=d.y+Math.sin(t*.72+d.phase)*18;
        const rim=clamp((Math.min(a,b,SIZE-a,SIZE-b))/68);
        const local=power*ease(1-Math.hypot(a-px,b-py)/120);
        ctx.globalAlpha=(.42+.34*Math.sin(t+d.phase))*rim*(1-fade);
        ctx.fillStyle=d.phase<3.14?"#65ffd4":"#5da9ff";
        ctx.beginPath();ctx.arc(a,b,d.radius*(1+local),0,circle);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }

  function tick(now) {
    animation=0;
    if(disposed || !visible || document.hidden) return;
    const dt=last?Math.min(250,now-last):16;
    last=now;
    if(desired!==null && scenes[desired]) select(desired);
    const settling=time-since< (index===0?transition:3350);
    if(!media.matches && (!paused || settling || pulse)) time+=dt;
    if(!paused && !media.matches && time-since>hold[index] && desired===null) advance();
    const k=1-Math.exp(-dt/83);
    x+=(tx-x)*k; y+=(ty-y)*k; power+=((over?1:0)-power)*k;
    const moving=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs((over?1:0)-power)*145>.2;
    if(dirty || now-lastPaint>=(moving?14:30)) {
      dirty=false;
      paint();
      lastPaint=now;
    }
    if(!media.matches && (!paused || settling || moving || pulse)) queue();
  }
  function queue() {
    if(!disposed && visible && !document.hidden && !animation) animation=requestAnimationFrame(tick);
  }
  function wake() { dirty=true; queue(); }
  function visibility() {
    last=0;
    if(!visible || document.hidden) {
      cancelAnimationFrame(animation); animation=0;
    } else wake();
  }
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();});
  const resizeObserver=new ResizeObserver(resize);
  viewport.observe(hero);
  resizeObserver.observe(hero);
  resizeObserver.observe(canvas);
  listen(window,"pointermove",e=>{if(e.pointerType!=="touch")pointer(e);});
  listen(document.documentElement,"pointerleave",leave);
  listen(window,"blur",leave);
  const action=hero.querySelector(".action");
  const showFoundry=()=>preview(1);
  listen(action,"pointerenter",e=>{if(e.pointerType==="mouse")showFoundry();});
  listen(action,"focus",showFoundry);
  listen(action,"pointerleave",()=>clearTimeout(previewTimer));
  hero.querySelectorAll(".art-switch [aria-pressed]").forEach((button,i)=>{
    listen(button,"pointerenter",e=>{if(e.pointerType==="mouse")preview(i);});
    listen(button,"pointerleave",()=>clearTimeout(previewTimer));
  });
  listen(window,"scroll",updateScroll);
  listen(document,"visibilitychange",visibility);
  listen(canvas.parentElement,"pointerdown",e=>{
    if(media.matches) return;
    pointer(e);
    pulse={x:(tx-offsetX)*SIZE/side,y:(ty-offsetY)*SIZE/side,t:time};
    wake();
  });
  listen(canvas.parentElement,"pointerup",e=>{if(e.pointerType==="touch")leave();});
  listen(canvas.parentElement,"pointercancel",leave);
  listen(media,"change",()=>{
    over=false; power=0; pulse=null; previous=null;
    paused=media.matches;
    onPause(paused);
    if(!paused && nextLoad<labels.length) prepare();
    updateScroll();
  });
  resize();
  prepare();
  return {select,advance,toggle,destroy(){
    clearTimeout(previewTimer);
    disposed=true; controller.abort(); cancelAnimationFrame(animation);
    viewport.disconnect(); resizeObserver.disconnect();
  }};
}
