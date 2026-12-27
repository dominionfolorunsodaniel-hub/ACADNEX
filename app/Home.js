import {PLANS} from '../lib/plans';
const FEATURES=['Timed CBT practice and mocks','Answer explanations','AI study assistant','Progress and weak topics','Study notes and flashcards','Leaderboard and daily question','Saved questions and study plan','Family and school packs'];
const FAQ=[['Are you part of WAEC, NECO or JAMB?','No. ACADNEX is an independent practice platform.'],['Do you have real past questions?','Not yet. They are coming soon. You can practise with exam-style questions now.'],['Is it free?','Yes. New accounts also get a 7-day trial with mock exams.'],['How do I pay?','By bank transfer, then upload your screenshot. We confirm it before your plan starts.']];
export default function Home(){return <>
  <img className="logo" src="/logo.png" alt="ACADNEX: Prepare Smarter. Achieve More."/>
  <div className="hero"><div><h1>Your next exam starts with today’s practice.</h1><p>For WAEC, NECO, JAMB, JUPEB and more.</p><a className="cta" href="#join">Start learning today</a></div><img src="/student.jpg" alt="Smiling student holding a tablet"/></div>
  <h2>What you get</h2><div className="grid">{FEATURES.map(f=><div className="card" key={f}>{f}</div>)}</div>
  <h2 id="pricing">Pricing</h2><div className="grid">{Object.values(PLANS).map(p=><div className="card" key={p.name}><b>{p.name}: ₦{p.price.toLocaleString()}</b><p>{p.perks}</p></div>)}</div>
  <h2 id="faq">Questions people ask</h2>{FAQ.map(([q,a])=><details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}
</>}
