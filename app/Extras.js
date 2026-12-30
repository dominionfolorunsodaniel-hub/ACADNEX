import {useState,useEffect} from 'react';
export function speak(text){const s=window.speechSynthesis;if(!s)return alert('This phone cannot read aloud.');if(s.speaking)return s.cancel();s.speak(new SpeechSynthesisUtterance(text.replace(/[*#_`]/g,'')))}
const shrink=(file,max,quality)=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);ok(c.toDataURL('image/jpeg',quality))};img.onerror=()=>no(new Error('Could not open that photo.'));img.src=URL.createObjectURL(file)});
export function Snap({api}){
  const [busy,setBusy]=useState(false),[reply,setReply]=useState('');
  const send=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setBusy(true);setReply('');
    try{const lite=document.documentElement.dataset.lite;const d=await api('snap',{image:await shrink(file,lite?900:1280,lite?0.55:0.75)});setReply(d.reply)}catch(x){setReply(x.message)}setBusy(false)};
  return <div className="card"><h2>📷 Snap a question</h2><p>Take a clear photo of one question. Don’t include faces or private details.</p>
    <input type="file" accept="image/*" aria-label="Photo of a question" disabled={busy} onChange={send}/>
    {busy&&<p>Reading your photo…</p>}{reply&&<><p aria-live="polite">{reply}</p><button onClick={()=>speak(reply)}>🔊 Listen / stop</button></>}</div>}
export function Plan({me,target}){
  const [date,setDate]=useState('');
  useEffect(()=>{try{setDate(localStorage.getItem('examdate')||'')}catch{}},[]);
  const days=date?Math.ceil((new Date(date+'T00:00')-new Date())/86400000):null,left=Math.max(0,20-(me.today||0)),weak=me.topics?.[0];
  return <div className="card today"><h2>Today’s plan</h2>
    <label>My exam date<input type="date" value={date} onChange={e=>{setDate(e.target.value);try{localStorage.setItem('examdate',e.target.value)}catch{}}}/></label>
    {days>0&&<p><b>{days} days left.</b></p>}
    <p>1. {left?`Answer ${left} more questions.`:'Daily questions done ✅'}</p>
    <p>2. {weak?`Revise ${weak.topic} (${weak.subject}), now at ${weak.pct}%.`:'Take one AI practice test to find your weak topics.'}</p>
    <p>3. {days!==null&&days<=14?'Sit one timed mock.':`Review your mistakes and aim for ${target}%.`}</p></div>}
