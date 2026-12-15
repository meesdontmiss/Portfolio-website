import React, { useEffect, useRef, useState } from "react";
import { AudioLines } from "lucide-react";
import { createDSP } from "./audio/dsp";
import bell from "./audio/fm-bell";

const notes = [["C",60],["D",62],["E",64],["G",67],["A",69],["C",72]];
const defaults = Object.fromEntries(Object.entries(bell.params).map(([key, param]) => [key, param.default]));
export default function Instrument() {
  const context = useRef(null);
  const timer = useRef(null);
  const [brightness, setBrightness] = useState(3.5);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => () => { clearTimeout(timer.current); context.current?.close(); }, []);
  async function play(note) {
    try {
      const ctx = context.current ??= new AudioContext();
      await ctx.resume();
      const out = ctx.createGain();
      out.gain.value = .30;
      out.connect(ctx.destination);
      const voice = bell.play({t:ctx.currentTime,note,vel:.8,p:{...defaults,index:brightness},dsp:createDSP(ctx),out});
      window.setTimeout(() => voice.release(ctx.currentTime), 690);
      window.setTimeout(() => out.disconnect(), 2000);
      setSelected(note);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setSelected(null), 700);
    } catch { setError("This browser could not start audio."); }
  }
  const line = Array.from({length:481},(_,i) => {
    const x=i/480, phase=x*Math.PI*8;
    return i+","+(48+31*Math.sin(phase+brightness*.39*Math.sin(3.5*phase))*Math.sin(Math.PI*x)**.4).toFixed(2);
  }).join(" ");
  return <div className="instrument">
    <div className="instrument-head"><span><AudioLines size={22}/> SoundLab</span><b>FM</b></div>
    <div className="instrument-screen"><div><b>Bell keys</b><span>FM SYNTHESIS</span></div>
      <svg viewBox="0 0 480 96" preserveAspectRatio="none" aria-hidden="true"><polyline points={line} fill="none" stroke="currentColor" strokeWidth="2"/></svg>
      <div className="screen-foot"><span>OP 01 + 02</span><span>{selected!==null?"NOTE ON":"READY"}</span></div>
    </div>
    <label className="slider">Brightness<input type="range" min="0" max="10" step=".1" value={brightness} onChange={e=>setBrightness(Number(e.target.value))}/><output>{brightness.toFixed(1)}</output></label>
    <div className="keys">{notes.map(([label,note],i)=><button key={note} className={selected===note?"pressed":""} aria-label={"Play "+label+(i===5?"5":"4")} onClick={()=>play(note)}>{label}<small>{i===5?"5":"4"}</small></button>)}</div>
    {error && <p role="status">{error}</p>}
  </div>;
}
