import {notFound} from 'next/navigation';
const E={jamb:['JAMB UTME','Practise Use of English plus your three other subjects with timed computer-based tests. UTME is scored out of 400.'],
waec:['WAEC SSCE','Revise your subjects topic by topic, then test yourself under time pressure.'],
neco:['NECO SSCE','Build confidence with short daily practice and revise the questions you miss.']};
export const generateStaticParams=()=>Object.keys(E).map(name=>({name}));
export async function generateMetadata({params}){const e=E[(await params).name];return e?{title:`${e[0]} practice questions and CBT | ACADNEX`,description:e[1]}:{}}
export default async function Page({params}){
  const e=E[(await params).name];if(!e)notFound();
  return <main><h1>{e[0]} practice</h1><p>{e[1]}</p>
    <div className="card"><h2>How to prepare</h2><p>1. Take one short test to find your weak topics.{'\n'}2. Answer a few questions every day.{'\n'}3. Return to what you missed after 1, 3 and 7 days.{'\n'}4. Sit timed mocks as your exam gets closer.</p></div>
    <a className="cta" href="/#join">Start practising</a><p><small>ACADNEX is independent and not affiliated with any examination body. Questions are exam-style practice.</small></p></main>}
