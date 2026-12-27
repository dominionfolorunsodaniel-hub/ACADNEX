'use client';
import {useEffect,useState} from 'react';
export default function Challenge({api}){
  const [d,setD]=useState(null),[a,setA]=useState({}),[err,setErr]=useState('');
  const call=async body=>{try{setD(await api('challenge',body));setErr('')}catch(e){setErr(e.message)}};
  useEffect(()=>{call({})},[]);
  return <div className="card"><h2>Weekly challenge</h2><p>10 questions, one attempt a week, marked by our server.</p><p role="alert">{err}</p>
    {d?.mine!=null?<p><b>Your score this week: {d.mine}</b></p>:d?.questions?.map((q,i)=><div key={q.id}><p>{i+1}. {q.question}</p>{q.options.map((o,j)=><button key={j} className={'opt '+(a[q.id]===j?'picked':'')} onClick={()=>setA({...a,[q.id]:j})}><i>{'ABCD'[j]}</i>{o}</button>)}</div>)}
    {d?.mine==null&&d?.questions?.length>0&&<button className="main" onClick={()=>confirm('Submit? You only get one attempt.')&&call({answers:a})}>Submit challenge</button>}
    <h3>School rankings</h3>{d?.schools?.map((s,i)=><p key={i}>{i+1}. {s.name}: {s.points} points</p>)}</div>;
}
