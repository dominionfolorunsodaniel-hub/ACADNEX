import {useState} from 'react';
import {PLANS} from '../lib/plans';
const Q={q:'Which organelle is responsible for photosynthesis?',o:['Mitochondrion','Chloroplast','Nucleus','Ribosome'],a:1};
const FEATURES=[['⏱️','Real CBT feel','Timed tests and mocks, so exam day feels familiar.'],['🤖','Your AI tutor','Stuck? Ask in English, Pidgin, Yoruba, Hausa or Igbo.'],['🔥','Daily streaks','Set goals, earn XP and collect badges.'],['⚔️','Challenge friends','Send a link and see who scores higher.'],['📈','Know your weak spots','See the topics to revise next.'],['👥','Family and school groups','Leaders can follow progress and give assignments.']];
const price=Object.values(PLANS).filter(p=>p.price).map(p=>`${p.name} ₦${p.price.toLocaleString()} (${p.perks})`).join('\n');
const FAQ=[['Is it free?','Yes. New accounts also get a 7-day trial with mock exams.'],['How much are the paid plans and how do I pay?',price+'\n\nLog in, open More, then Upgrade. Pay by bank transfer and upload your screenshot. Your plan starts after we confirm it.'],['Do you have real past questions?','Not yet. They are coming soon. You can practise with exam-style questions now.'],['Are you part of WAEC, NECO or JAMB?','No. ACADNEX is an independent practice platform.']];
export default function Home({children,onLogin}){
  const [pick,setPick]=useState(null);
  const ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/>
    <div className="intro">
      <div className="brand"><img src="/logo-sm.png" alt="" width="36" height="36"/>ACADNEX<a href="#join" onClick={onLogin}>Log in</a></div>
      <img className="face" src="/student-sm.jpg" width="130" height="130" alt="Smiling student holding a tablet"/>
      <h1>Walk into your exam like you’ve been there before.</h1>
      <p>Practise for JAMB, WAEC, NECO and more, a few questions a day. Free to start. New accounts get a 7-day trial with mock exams, then stay on the free plan unless you choose to upgrade.</p>
      <a className="cta" href="#join">Start for free</a>
    </div>
    <section className="card try"><h2>Try one now</h2><p>{Q.q}</p>
      {Q.o.map((o,j)=><button key={o} className={'opt '+(pick===null?'':j===Q.a?'right':pick===j?'wrong':'')} onClick={()=>setPick(j)}><i>{'ABCD'[j]}</i>{o}</button>)}
      <p aria-live="polite">{pick===null?'Tap your answer.':pick===Q.a?'Correct! 🎉 Create your account to keep going.':'Not quite, it’s the chloroplast. Now you know. 💪'}</p>{pick!==null&&<a className="cta" href="#join">Create your free account →</a>}</section>
    {children}
    <h2>Why students come back</h2><div className="grid">{FEATURES.map(([i,t,d])=><div className="card feat" key={t}><i>{i}</i><h3>{t}</h3><p>{d}</p></div>)}</div>
    <p><a href="/exam/jamb">JAMB practice</a> · <a href="/exam/waec">WAEC practice</a> · <a href="/exam/neco">NECO practice</a></p>
    <h2 id="faq">Questions people ask</h2>{FAQ.map(([q,a])=><details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}
  </>}
