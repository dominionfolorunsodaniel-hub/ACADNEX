'use client';
import {useEffect,useState} from 'react';
export default function Admin(){
  const [d,setD]=useState(null),[err,setErr]=useState(''),[text,setText]=useState('');
  const call=async(body={})=>{const r=await fetch('/api/admin',{method:'POST',body:JSON.stringify(body)});const j=await r.json();if(r.ok){setD(j);setErr(body.do?'Saved.':'')}else setErr(j.error)};
  useEffect(()=>{call()},[]);
  return <main><h1>Admin</h1><p role="alert">{err}</p>{d&&<>
    <p>{d.stats.students} students, {d.stats.questions} questions, {d.stats.tests} tests taken</p>
    <textarea aria-label="Announcement or question JSON" rows="6" placeholder="Announcement text, or a JSON list of past questions" value={text} onChange={e=>setText(e.target.value)}/>
    <button onClick={()=>call({do:'announce',text})}>Send announcement</button> <button onClick={()=>call({do:'upload',text})}>Upload questions</button> <button onClick={()=>call({do:'note',text})}>Add study note</button> <button onClick={()=>confirm('Delete this question?')&&call({do:'delete',text})}>Delete question by number</button> <button onClick={()=>call({do:'check',text})}>Mark question number as checked</button>
    <h2>Payments to confirm</h2>{d.payments.map(p=><div className="card" key={p.id}><p>{p.plan}, ₦{p.amount}, from {p.sender} ({p.email})</p>{p.proof&&<img src={p.proof} alt="Payment screenshot" style={{maxWidth:'100%'}}/>}<button onClick={()=>confirm('Is the money in your account?')&&call({do:'approve',id:p.id})}>Approve</button> <button onClick={()=>call({do:'reject',id:p.id})}>Reject</button></div>)}
    <button onClick={async()=>{const r=await fetch('/api/admin',{method:'POST',body:JSON.stringify({do:'export'})});if(!r.ok)return setErr('Export failed.');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify((await r.json()).data)],{type:'application/json'}));a.download='acadnex-export.json';a.click()}}>Download data copy</button>
    <h2>Support</h2>{d.tickets.map(t=><div className="card" key={t.id}><p>{t.message}{'\n'}{t.reply&&'Reply: '+t.reply}</p><button onClick={()=>{const x=prompt('Reply');if(x)call({do:'reply',id:t.id,text:x})}}>Reply</button></div>)}
    <h2>Newest students</h2>{d.students.map(s=><p key={s.id}>{s.name} ({s.username}), {s.email} <button onClick={()=>{const x=prompt('New password (8+ characters)');if(x)call({do:'reset',id:s.id,password:x})}}>Reset password</button></p>)}
  </>}<a href="/">Back</a></main>;
}
