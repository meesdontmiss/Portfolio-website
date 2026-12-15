import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUpRight, AudioLines, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Instrument from "./Instrument";

const projects = [
  {id:"soundlab",title:"SoundLab",tag:"Audio software",group:"Software",cover:"soundlab",intro:"A sound-design workstation for playing, shaping, and exporting instruments.",role:"Product design and development",stack:"JavaScript, Node.js, Web Audio, MIDI",detail:"I built SoundLab around a producer’s loop: audition a patch, change its character, and keep the take. One sound definition drives keyboard playback and offline rendering. The instrument on this page uses the FM Bell Keys patch from the workstation.",media:[["soundlab","FM Bell Keys open in the SoundLab workstation"]]},
  {id:"autoedit",title:"AutoEdit Recap",tag:"Creative tools",group:"Software",intro:"A Premiere Pro extension that connects beat detection to timeline editing.",role:"Workflow design and development",stack:"React, Web Audio, ExtendScript, Adobe Premiere Pro",detail:"I designed a panel around the decisions I make when cutting a recap. It estimates beat timestamps from the music and offers tap tempo when the track needs a human ear. A bridge passes editing instructions from the React panel to Premiere’s timeline. The diagram shows how those parts fit together.",media:[]},
  {id:"horizon",title:"Horizon Media Group",tag:"Web design & engineering",group:"Software",cover:"horizon",intro:"An editorial website that brings a studio’s reel, services, and work into one sequence.",role:"Web design and frontend development",stack:"JavaScript, CSS, responsive design",detail:"I paired large editorial type with a warm horizon motif. The frontend changes layout for smaller screens, gates hover effects by input type, and respects reduced-motion settings. The stills show the site design and its services section.",media:[["horizon","Horizon Media Group landing page"],["horizon-services","Services index and visual direction"]]},
  {id:"bilk",title:"BILK Brand Objects",tag:"3D art direction",group:"Visual work",cover:"bilk",intro:"A fictional product line told through packaging, character art, and a vending machine.",role:"3D design and visual direction",stack:"Blender, digital compositing",detail:"I carried the same orange packaging, oversized lettering, and character silhouette across a product family. The vending machine brings those elements together in a single object, while the campaign banner shows how the identity works at a different scale.",media:[["bilk","BILK vending machine render"],["bilk-gallon","Gallon package detail"],["bilk-objects","BILK campaign banner"]]},
  {id:"artist-cuts",title:"Artist Visual Cuts",tag:"Editing & motion",group:"Visual work",cover:"farris",intro:"Music-led edits built around the rhythm and visual identity of each release.",role:"Editing and motion design",stack:"Premiere Pro, After Effects",detail:"These two artist visuals use different rhythms and formats. New Fiji layers color and compositing across a widescreen frame. All Night Long uses portrait framing to keep the performer at the center of the edit.",media:[["farris","Farris Swisher — New Fiji","farris-swisher"],["artist","Kyla Fajardo — All Night Long","all-night-long"]]}
];
const resume="/resume/Misael_De_Jesus_Creative_Technologist.pdf";
const creativeResume="/resume/Misael_De_Jesus_Motion_and_Video.pdf";
const email="dejesusmisael95@gmail.com";
const img = id => "/work/"+id+".webp";
function EditDiagram() {
  return <div className="edit-diagram" aria-label="Music track to beat map to Premiere timeline">
    <div><AudioLines size={19}/> AutoEdit <span>RECAP</span></div>
    <section><b>Music track</b><i className="audio-track"/></section><section><b>Beat map</b><i className="beat-track"/></section>
    <section><b>Timeline</b><i className="clip-track"/></section><small>Beat detection → Edit decisions → Premiere Pro</small>
  </div>;
}
function ProjectDialog({project,onClose}){
  const ref=useRef(null);
  const [index,setIndex]=useState(0);
  const count=project.media.length;
  const next=delta=>setIndex(i=>(i+delta+count)%count);
  useEffect(()=>{ const el=ref.current;const previous=document.activeElement;el.showModal();document.body.classList.add("viewing");return()=>{el.close();document.body.classList.remove("viewing");previous?.focus?.()}; },[]);
  const item=project.media[index];
  return <dialog ref={ref} aria-labelledby="case-title" onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose()}} onKeyDown={e=>{if(count>1 && ["ArrowLeft","ArrowRight"].includes(e.key) && e.target.tagName!=="VIDEO")next(e.key==="ArrowLeft"?-1:1)}}>
    <article className="case"><header><span className="meta">{project.tag}</span><button className="icon" aria-label="Close project" onClick={onClose}><X/></button></header>
    <h2 id="case-title">{project.title}</h2><p>{project.detail}</p>
    <div className={"case-media "+project.id}>{item ? item[2]?<video key={item[2]} controls playsInline preload="metadata" poster={img(item[0])} aria-label={item[1]} src={"/work/"+item[2]+".mp4"}/>:<img src={img(item[0])} alt={item[1]}/>:<EditDiagram/>}</div>
    <div className="case-caption"><span>{item?.[1]??"Extension workflow"}</span>{count>1&&<div><button className="icon" onClick={()=>next(-1)} aria-label="Previous item"><ChevronLeft/></button><span>{index+1} / {count}</span><button className="icon" onClick={()=>next(1)} aria-label="Next item"><ChevronRight/></button></div>}</div>
    <dl><div><dt>My role</dt><dd>{project.role}</dd></div><div><dt>Tools & methods</dt><dd>{project.stack}</dd></div></dl>
    </article></dialog>;
}
export default function App(){
  const [filter,setFilter]=useState("All work");
  const getProject=()=>projects.find(p=>location.hash==="#project-"+p.id);
  const [active,setActive]=useState(getProject);
  useEffect(()=>{const sync=()=>setActive(getProject());window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync)},[]);
  function close(){history.replaceState(null,"",location.pathname+location.search+"#work");setActive(undefined);}
  return <><a className="skip" href="#work">Skip to projects</a>
  <header className="nav wrap"><a className="wordmark" href="#home" aria-label="Misael De Jesus home">mdj<span>.</span></a><nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav><a className="nav-resume" href={resume}>Résumé <ArrowDownToLine size={15}/></a></header>
  <main id="home">
  <section className="hero wrap"><div className="bio"><p className="meta city"><i/> Chicago, Illinois</p><h1>Misael<br/><em>De Jesus.</em></h1><p className="bio-text">I build software for creative work. My tools turn sound into instruments, music into edits, and ideas into interactive websites.</p><a className="btn" href="#work">Explore my work <ArrowDown size={17}/></a></div>
  <figure className="hero-figure"><div className="instrument-mount"><Instrument/></div><figcaption><span><b>SoundLab</b> / Play a key to listen</span><a aria-label="View SoundLab case study" href="#project-soundlab"><ArrowUpRight size={20}/></a></figcaption></figure></section>
  <section className="work wrap" id="work"><div className="section-head"><h2>Selected work<span>.</span></h2><div className="filters" aria-label="Filter projects">{["All work","Software","Visual work"].map(f=><button key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
  <div className="grid">{projects.filter(p=>filter==="All work"||p.group===filter).map(p=><a className="card" href={"#project-"+p.id} key={p.id}><div className={"cover "+p.id}>{p.cover?<img loading="lazy" alt="" src={img(p.cover)}/>:<EditDiagram/>}{p.id==="artist-cuts"&&<span className="play-mark"><Play size={21}/></span>}</div><div className="card-meta"><span className="meta">{p.tag}</span><ArrowUpRight size={19}/></div><h3>{p.title}</h3><p>{p.intro}</p></a>)}</div></section>
  <section className="exp" id="experience"><div className="wrap exp-grid"><div><p className="meta">Background</p><h2>Experience<span>.</span></h2><p className="exp-intro">Editing taught me to notice when timing feels wrong. Building tools gave me a way to fix it.</p><a href={resume}>Product résumé <ArrowDownToLine size={16}/></a> <a href={creativeResume}>Motion résumé <ArrowDownToLine size={16}/></a></div><div className="roles">
  <article><small>Independent projects</small><h3>Creative software & web development</h3><p>Audio instruments, editing workflows, and interactive websites. React, JavaScript, TypeScript, Node.js, and Web Audio.</p></article>
  <article><small>2021–present · Self-employed</small><h3>Videographer & creative technologist</h3><p>Shot planning, editing, color, sound, and delivery for music, brand, and event work.</p></article>
  <article><small>2019–present · Freelance & contract</small><h3>Video editor & motion designer</h3><p>Artist visuals, campaign edits, animated titles, and 3D brand assets. Premiere Pro, After Effects, and Blender.</p></article></div></div></section>
  </main><footer className="wrap" id="contact"><div><p className="meta">Chicago & remote</p><h2>Get in touch<span>.</span></h2></div><a href={"mailto:"+email}>{email} <ArrowRight size={20}/></a></footer>
  {active&&<ProjectDialog key={active.id} project={active} onClose={close}/>}</>;
}
