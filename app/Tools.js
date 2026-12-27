import {useState} from 'react';
export function Aggregate(){
  const [v,setV]=useState({jamb:'',post:'',olevel:'',wj:50,wp:50,wo:0});
  const field=(k,label,max)=><label key={k}>{label}<input type="number" inputMode="decimal" min="0" max={max} value={v[k]} onChange={e=>setV({...v,[k]:e.target.value})}/></label>;
  const weights=+v.wj + +v.wp + +v.wo, ok=weights===100&&v.jamb!==''&&+v.jamb>=0&&+v.jamb<=400&&+v.post>=0&&+v.post<=100&&+v.olevel>=0&&+v.olevel<=100;
  const total=v.jamb/400*v.wj+v.post/100*v.wp+v.olevel/100*v.wo;
  return <div className="card"><h2>Aggregate calculator</h2><p>Every school has its own formula. Confirm the percentages with your school.</p>
    {field('jamb','JAMB score (out of 400)',400)}{field('post','Post-UTME (out of 100)',100)}{field('olevel','O’level score (out of 100)',100)}
    <details><summary>Change the percentages</summary>{field('wj','JAMB %',100)}{field('wp','Post-UTME %',100)}{field('wo','O’level %',100)}</details>
    <p aria-live="polite"><b>{ok?`Your aggregate: ${total.toFixed(2)}%`:weights!==100?'The percentages must add up to 100.':'Enter your scores.'}</b></p></div>}
export function TopicMap({topics}){
  const subjects=[...new Set(topics.map(t=>t.subject))];
  return <div className="card"><h2>Topic map</h2><p>Red: revise now. Yellow: almost there. Green: strong.</p>
    {!subjects.length&&<p>Take an AI practice test to fill your map.</p>}
    {subjects.map(s=><div key={s}><b>{s}</b><div className="map">{topics.filter(t=>t.subject===s).map(t=><span key={t.topic} className={t.pct<50?'red':t.pct<75?'amber':'green'}>{t.topic} {t.pct}%</span>)}</div></div>)}</div>}
