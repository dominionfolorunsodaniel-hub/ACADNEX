'use client';
import {useEffect,useState,useRef} from 'react';
import {PLANS,BANK} from '../lib/plans';
import Home from './Home';
import Icon from './Icon';
import {Snap,Plan,speak} from './Extras';
import {Aggregate,TopicMap} from './Tools';
import Challenge from './Challenge';
const EXAMS=['JAMB','WAEC','NECO','JUPEB','NABTEB','GCE','IJMB','Post-UTME','BECE','Common Entrance','Direct Entry','Nursing Entrance','Scholarship','SAT','IELTS'];
const SUBJECTS=['English','Mathematics','Physics','Chemistry','Biology','Economics','Government','Literature','CRS','IRS','Geography','Commerce','Accounting','Agricultural Science','Civic Education','Further Mathematics','General Paper','Verbal Reasoning','Quantitative Reasoning','Basic Science'];
const api=async(a,body={})=>{let r;try{r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}catch{throw new Error('No internet. Check your connection and try again.')}const d=await r.json().catch(()=>({error:'The server took too long. Try again.'}));if(!r.ok)throw new Error(d.error);return d};

function Calculator(){
  const [v,setV]=useState('');
  const solve=()=>{try{if(/^[0-9+\-*/.() ]+$/.test(v))setV(String(Number(Function('return ('+v+')')().toFixed(8))))}catch{setV('')}};
  return <details className="card calc"><summary>Calculator</summary><input readOnly aria-label="Calculator display" value={v}/>
    {['7','8','9','/','4','5','6','*','1','2','3','-','0','.','(',')','+'].map(k=><button key={k} onClick={()=>setV(v+k)}>{k}</button>)}
    <button onClick={solve}>=</button><button onClick={()=>setV('')}>Clear</button></details>;
}

export default function App(){
  const [study,setStudy]=useState(false),[flag,setFlag]=useState({}),[card,setCard]=useState(0),[proof,setProof]=useState(''),[task,setTask]=useState(''),[lang,setLang]=useState('English'),[flip,setFlip]=useState(false);
  const CARDS=[['Speed formula','distance ÷ time'],['Unit of force','newton'],['pH of a neutral solution at 25 °C','7'],['Organelle for photosynthesis','chloroplast'],['Simple interest formula','PRT ÷ 100'],['Law of demand','Other things equal, quantity demanded falls as price rises']];
  const [me,setMe]=useState(null),[ready,setReady]=useState(false),[tab,setTab]=useState('Practice');
  const [f,setF]=useState({exam:'JAMB',subject:'English',source:'ai',topic:''});
  const [qs,setQs]=useState([]),[picked,setPicked]=useState({}),[done,setDone]=useState(false),[left,setLeft]=useState(0);
  const [chat,setChat]=useState([]),[text,setText]=useState(''),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');
  const [auth,setAuth]=useState({name:'',email:'',password:''}),[isNew,setNew]=useState(true),[forgot,setForgot]=useState(false),[code,setCode]=useState(''),[liked,setLiked]=useState({});
  const [others,setOthers]=useState(['Mathematics','Physics','Chemistry']),[mock,setMock]=useState(false),[date,setDate]=useState(''),[cur,setCur]=useState(0),[help,setHelp]=useState(''),[sender,setSender]=useState(''),[plan,setPlan]=useState(''),[see,setSee]=useState(false),[acc,setAcc]=useState({}),[join,setJoin]=useState('');
  const [paused,setPaused]=useState(false),[missed,setMissed]=useState([]),[duel,setDuel]=useState(null);
  useEffect(()=>{setPaused(false)},[qs]);
  useEffect(()=>{try{setMissed(JSON.parse(localStorage.getItem('missed'))||[]);const p=new URLSearchParams(location.search);if(p.get('c')){localStorage.setItem('duel',JSON.stringify({ids:p.get('c').split('.').map(Number),score:Number(p.get('s'))||0,t:Number(p.get('t'))||0}));history.replaceState(null,'','/')}setDuel(JSON.parse(localStorage.getItem('duel')))}catch{}},[]);
  const keep=list=>{setMissed(list);try{localStorage.setItem('missed',JSON.stringify(list))}catch{}};
  const play=(questions,label)=>{setMock(label);setCur(0);setPicked({});setFlag({});setDone(false);setLeft(questions.length*60);setQs(questions);window.scrollTo(0,0)};
  const accept=()=>run(async()=>{const {questions}=await api('quiz',{source:'link',ids:duel.ids});if(!questions.length)throw new Error('This challenge is no longer available.');play(questions,false);setRival({...duel,key:questions.map(q=>q.id).sort().join()});setF({...f,source:'bank'});localStorage.removeItem('duel');setDuel(null)});
  const idle=!qs.length||paused;
  const due=missed.filter(q=>!q.due||q.due<=Date.now());
  const [lite,setLite]=useState(false);
  useEffect(()=>{try{setLite(!!localStorage.getItem('lite'));const r=new URLSearchParams(location.search).get('ref');if(r)localStorage.setItem('ref',r)}catch{}},[]);
  useEffect(()=>{if(lite)document.documentElement.dataset.lite='1';else delete document.documentElement.dataset.lite},[lite]);
  const [menu,setMenu]=useState(false),[view,setView]=useState('today');
  const VIEWS=[['today','Today'],['start','Practise'],['grow','My growth']],touch=useRef(null);
  const go=t=>{setTab(t);setMenu(false);setMsg('');window.scrollTo(0,0)};
  const swipeStart=e=>{touch.current=e.target.closest('.tiles,input,textarea,select')?null:[e.touches[0].clientX,e.touches[0].clientY]};
  const swipeEnd=e=>{if(!touch.current||tab!=='Practice'||!idle)return;const dx=e.changedTouches[0].clientX-touch.current[0],dy=e.changedTouches[0].clientY-touch.current[1];if(Math.abs(dx)<70||Math.abs(dx)<2*Math.abs(dy))return;const i=VIEWS.findIndex(v=>v[0]===view)+(dx<0?1:-1);if(VIEWS[i])setView(VIEWS[i][0])};
  const examDay=()=>run(async()=>{const list=['English',...others];if(new Set(list).size<4)throw new Error('Pick three different mock subjects below first.');
    let all=[];for(const subject of list){const {questions}=await api('quiz',{source:'bank',subject});if(!questions.length)throw new Error(`No saved ${subject} questions yet.`);all=all.concat(questions)}
    setStudy(false);setF({...f,exam:'JAMB'});play(all,'Exam day');});
  const [step,setStep]=useState(0),[theme,setTheme]=useState('');
  useEffect(()=>{try{setTheme(localStorage.getItem('theme')||'');if(!localStorage.getItem('welcomed'))setStep(1)}catch{}},[]);
  useEffect(()=>{if(theme)document.documentElement.dataset.theme=theme},[theme]);
  const flipTheme=()=>{const dark=theme?theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches,next=dark?'light':'dark';setTheme(next);try{localStorage.setItem('theme',next)}catch{}};
  const finish=()=>{setStep(0);try{localStorage.setItem('welcomed','1');localStorage.setItem('target',target)}catch{}};
  const card_=()=>{const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d');x.fillStyle='#1739c9';x.fillRect(0,0,1080,1080);x.fillStyle='#ffe14d';x.fillRect(90,330,900,360);x.textAlign='center';x.fillStyle='#fff';x.font='bold 70px sans-serif';x.fillText('ACADNEX',540,170);x.fillText('Can you beat my score?',540,860);x.fillStyle='#131a3a';x.font='bold 220px sans-serif';x.fillText(score+'/'+qs.length,540,590);
    c.toBlob(async b=>{const file=new File([b],'my-score.png',{type:'image/png'});try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=file.name;a.click()}}catch{}})};
  const [sure,setSure]=useState(false);
  useEffect(()=>{setSure(false)},[qs,done]);
  const [rival,setRival]=useState(null),[pack,setPack]=useState([]);
  useEffect(()=>{try{setPack(JSON.parse(localStorage.getItem('pack'))||[])}catch{}
    navigator.serviceWorker?.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>caches.open('acadnex-v1')).then(c=>c.addAll(['/','/icon.png',...performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.includes('/_next/static/'))])).catch(()=>{})},[]);
  const savePack=()=>run(async()=>{const {questions}=await api('quiz',{source:'bank',subject:f.subject});if(!questions.length)throw new Error('No saved questions for this subject yet. Try AI practice first.');
    const next=[...questions,...pack.filter(q=>q.subject!==f.subject)].slice(0,100);localStorage.setItem('pack',JSON.stringify(next));setPack(next);setMsg(f.subject+' saved for offline practice.')});
  const [times,setTimes]=useState({}),[bad,setBad]=useState(false),[target,setTarget]=useState(70);
  useEffect(()=>{setTimes({});setBad(false)},[qs]);
  useEffect(()=>{try{setTarget(Number(localStorage.getItem('target'))||70)}catch{}},[]);
  const group=(body,done)=>run(async()=>{await api('group',body);await load();setMsg(done)});
  const profile={name:me?.user?.name||'',timetable:me?.user?.timetable||'',hidden:!!me?.user?.hidden,...acc};
  const edit=k=>e=>setAcc({...acc,[k]:e.target.value});
  const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Exam,Subject,Score,Total,Date\n'+me.results.map(r=>[r.exam,r.subject,r.score,r.total,r.created_at.slice(0,10)].join(',')).join('\n')],{type:'text/csv'}));a.download='acadnex-report.csv';a.click()};
  useEffect(()=>{try{const a=JSON.parse(localStorage.getItem('attempt'));if(a){setQs(a.qs);setPicked(a.picked);setLeft(a.left);setMock(a.mock);setF(a.f)}}catch{}},[]);
  useEffect(()=>{try{if(qs.length&&!done)localStorage.setItem('attempt',JSON.stringify({qs,picked,left,mock,f}));else if(done)localStorage.removeItem('attempt')}catch{}},[qs,picked,left,done]);
  const send=message=>run(async()=>{await api('ticket',{message});setHelp('');await load();setMsg('Sent to support.')});
  useEffect(()=>{try{setDate(localStorage.getItem('examDate')||'')}catch{}},[]);
  const load=()=>api('me').then(d=>{setMe(d);setLiked(Object.fromEntries((d.likes||[]).map(i=>[i,true])));try{localStorage.setItem('me',JSON.stringify(d))}catch{}}).catch(e=>{let saved=null;try{if(e.message.startsWith('No internet'))saved=JSON.parse(localStorage.getItem('me'));else localStorage.removeItem('me')}catch{}setMe(saved)}).finally(()=>setReady(true));
  useEffect(()=>{load()},[]);
  const run=async fn=>{setBusy(true);setMsg('');try{await fn()}catch(e){setMsg(e.message)}setBusy(false)};
  const score=qs.filter((q,i)=>picked[i]===q.answer).length;
  const topics=()=>Object.values(qs.reduce((m,q,i)=>{if(!q.topic)return m;const subject=q.subject||f.subject,k=subject+q.topic;m[k]=m[k]||{subject,topic:q.topic,score:0,total:0};m[k].total++;if(picked[i]===q.answer)m[k].score++;return m},{}));
  const redo=()=>{setQs(qs.filter((q,i)=>picked[i]!==q.answer));setPicked({});setCur(0);setLeft((qs.length-score)*60);setMock('');setF({...f,source:'bank'});setDone(false)};
  const full=()=>run(async()=>{if(new Set(others).size<3)throw new Error('Pick three different subjects besides English.');const {questions}=await api('full',{others});setF({...f,exam:'JAMB'});setMock('JAMB full mock');setCur(0);setQs(questions);setPicked({});setDone(false);setLeft(7200)});
  const shown=i=>done||(study&&!mock&&picked[i]!==undefined);
  const speak=q=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(q.question+'. '+q.options.map((o,j)=>'ABCD'[j]+'. '+o).join('. ')))};
  useEffect(()=>{const key=e=>{if(tab!=='Practice'||done||idle||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
    const k=e.key.toLowerCase(),j='abcd'.indexOf(k);
    if(k.length===1&&j>=0&&!shown(cur))setPicked({...picked,[cur]:j});
    if(k==='s')setSure(true);if(k==='r'&&cur>0)setCur(cur-1);if(k==='n'&&cur<qs.length-1)setCur(cur+1);if(k==='p'&&cur>0)setCur(cur-1);if(k==='f')setFlag({...flag,[qs[cur].id]:!flag[qs[cur].id]})};
    window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)});
  const shrink=async file=>{try{const img=await createImageBitmap(file),s=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);setProof(c.toDataURL('image/jpeg',0.7))}catch{setProof('');setMsg('That image could not be read. Use a screenshot.')}};
  const submit=()=>run(async()=>{setDone(true);const body={...f,subject:mock?mock:f.source==='liked'?'Liked questions':f.source==='fix'?'Weak topics':f.subject,score,total:qs.length,topics:topics(),answers:qs.map((q,i)=>[q.id,picked[i]??-1])};
    const day=86400000,old=new Map(missed.map(q=>[q.id,q])),ids=new Set(qs.map(q=>q.id)),again=[];
    qs.forEach((q,i)=>{const was=old.get(q.id);if(picked[i]!==q.answer)again.push({...q,box:0,due:Date.now()+day});else if(was){const box=(was.box||0)+1;if(box<3)again.push({...was,box,due:Date.now()+day*[1,3,7][box]})}});
    keep([...again,...missed.filter(q=>!ids.has(q.id))].slice(0,60));
    try{await api('result',body);await load()}catch{try{localStorage.setItem('pending',JSON.stringify([...[].concat(JSON.parse(localStorage.getItem('pending'))||[]),body]));setMsg('Saved on this device. It will upload when you are back online.')}catch{setMsg('Your score could not be saved.')}}});
  const sending=useRef(false);
  useEffect(()=>{const flush=async()=>{if(!me||sending.current)return;sending.current=true;try{let list=[].concat(JSON.parse(localStorage.getItem('pending'))||[]);
      if(list.length){while(list.length){await api('result',list[0]);list=[].concat(JSON.parse(localStorage.getItem('pending'))||[]).slice(1);localStorage.setItem('pending',JSON.stringify(list))}load()}}catch{}sending.current=false};
    flush();window.addEventListener('online',flush);return()=>window.removeEventListener('online',flush)},[!!me]);
  useEffect(()=>{if(!qs.length||done||paused)return;if(left<=0){submit();return}const t0=Date.now(),t=setTimeout(()=>{const gone=Math.max(1,Math.round((Date.now()-t0)/1000));setTimes(x=>({...x,[cur]:(x[cur]||0)+gone}));setLeft(left-gone)},1000);return()=>clearTimeout(t)},[left,qs,done,paused]);
  const startMock=()=>run(async()=>{const list=['English',...others];if(new Set(list).size<4)throw new Error('Pick three different subjects besides English.');
    let all=[];for(const subject of list){const {questions}=await api('quiz',{exam:'JAMB',subject,source:'ai',mock:true});all=all.concat(questions.map(q=>({...q,subject})))}
    setF({...f,exam:'JAMB'});setMock('JAMB mini mock');setCur(0);setQs(all);setPicked({});setDone(false);setLeft(all.length*60)});
  const start=()=>run(async()=>{setMock(false);const {questions}=await api('quiz',f);if(!questions.length)throw new Error('No questions here yet. Try AI practice.');setCur(0);setQs(questions);setPicked({});setDone(false);setLeft(questions.length*60)});
  const ask=q=>run(async()=>{const next=[...chat,{role:'user',content:q}];setChat(next);setText('');setTab('AI tutor');let reply;try{({reply}=await api('tutor',{messages:next}))}catch(e){setChat(chat);setText(q);throw e}setChat([...next,{role:'assistant',content:reply}])});
  const field=(k,list)=><select aria-label={k} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}>{list.map(x=><option key={x}>{x}</option>)}</select>;

  if(!me)return <main className="landing">
    {!ready&&<div className="splash over"><img src="/logo-sm.png" alt=""/></div>}
    <Home onLogin={()=>setNew(false)}>
    <form id="join" className="card" onSubmit={e=>{e.preventDefault();run(async()=>{await api(forgot?'reset':isNew?'register':'login',{...auth,code,ref:localStorage.getItem('ref')});await load()})}}>
      {!forgot&&process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID&&<p><a className="cta" href="/api/google">Continue with Google</a></p>}
      <h2>{forgot?'Reset your password':isNew?'Create your free account':'Welcome back 👋'}</h2>
      {!forgot&&<div className="seg">{[[true,'Sign up'],[false,'Log in']].map(([v,t])=><button type="button" key={t} aria-pressed={isNew===v} onClick={()=>{setNew(v);setMsg('')}}>{t}</button>)}</div>}
      {(forgot?['username','password']:isNew?['name','username','email','password']:['username','password']).map(k=><input key={k} required placeholder={k[0].toUpperCase()+k.slice(1)} type={k==='email'?'email':k==='password'&&!see?'password':'text'} id={'f-'+k} name={k} autoComplete={k==='password'?(isNew||forgot?'new-password':'current-password'):k} autoCapitalize={k==='name'?'words':'none'} aria-label={k} value={auth[k]||''} onChange={e=>setAuth({...auth,[k]:e.target.value})}/>)}
      {(isNew||forgot)&&<small>Password: at least 8 characters.</small>}
      <label className="see"><input type="checkbox" checked={see} onChange={e=>setSee(e.target.checked)}/> Show password</label>
      {forgot&&<><p>Enter your username, tap Send code, check your email (and spam), then type the code and a new password.</p>
      <button type="button" disabled={busy} onClick={()=>run(async()=>{await api('send-code',{username:auth.username});setMsg('If that account exists, a code is on its way.')})}>Send code</button>
      <input required inputMode="numeric" placeholder="6-digit code" value={code} onChange={e=>setCode(e.target.value)}/></>}
      <button className="main" disabled={busy}>{busy?'Please wait…':forgot?'Change password':isNew?'Create account':'Log in'}</button>{' '}
      <button type="button" onClick={()=>{setForgot(!forgot);setNew(false)}}>{forgot?'Back to log in':'Forgot password?'}</button>{' '}
      {isNew&&!forgot&&<p><small>By creating an account you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</small></p>}
      <p role="alert">{msg}</p><p>{['about','privacy','terms','cookies','refunds','disclaimer','copyright'].map(x=><a key={x} href={'/'+x} style={{marginRight:10}}>{x}</a>)}<br/>ACADNEX is independent and not affiliated with WAEC, NECO, JAMB or any examination body.</p>
    </form></Home></main>;

  return <main data-view={view} onTouchStart={swipeStart} onTouchEnd={swipeEnd} className={tab==='Practice'&&!idle&&!done?'exam':tab==='Practice'&&idle?'home':''}>
    <header className="top"><button className="burger" aria-label="Open menu" aria-expanded={menu} onClick={()=>setMenu(true)}><Icon n="More"/></button><img src="/logo-sm.png" alt="ACADNEX"/><span className="streak">🔥 {me.streak} day streak</span><button aria-label="Switch light or dark" onClick={flipTheme}>◐</button></header>
    {menu&&<div className="shade" onClick={()=>setMenu(false)}/>}
    <aside className={menu?'side open':'side'}><b>ACADNEX</b>{['Practice','AI tutor','Progress','Leaderboard','Challenge','Study','Notes','Group','Upgrade','Account','Support'].map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>go(t)}><Icon n={t}/>{t==='Practice'?'Home':t}</button>)}
      <button onClick={()=>run(async()=>{await api('logout');['attempt','pending','me','pack','missed','duel'].forEach(k=>localStorage.removeItem(k));location.reload()})}><Icon n="Out"/>Log out</button></aside>
    {tab!=='Practice'&&<h2 className="title">{tab}</h2>}
    {tab==='Practice'&&idle&&<div className="views">{VIEWS.map(([k,t])=><button key={k} aria-pressed={view===k} onClick={()=>setView(k)}>{t}</button>)}</div>}
    {step>0&&me.results.length===0&&idle&&<div className="sheet" role="dialog" aria-label="Set up your study space"><div className="card"><small>Step {step} of 3</small>
      <h2>{['Which exam are you writing?','Which subject first?','What score are you aiming for?'][step-1]}</h2>
      {step===1&&field('exam',EXAMS)}{step===2&&field('subject',SUBJECTS)}{step===3&&<><b>{target}%</b><input type="range" min="40" max="100" step="5" aria-label="Target score" value={target} onChange={e=>setTarget(Number(e.target.value))}/></>}
      <button onClick={finish}>Skip</button> <button className="main" onClick={()=>step<3?setStep(step+1):finish()}>{step<3?'Next':'Start practising'}</button></div></div>}
    {tab==='Practice'&&done&&qs.length>0&&score/qs.length>=0.7&&<div className="confetti" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{left:i*37%100+'%',animationDelay:i%9/10+'s',background:['#ffe14d','#1769ff','#ff5a7a','#22b573'][i%4]}}/>)}</div>}
    {msg&&<p role="alert" className="card">{msg}</p>}
    {me.trialUntil&&me.plan==='free'&&<p data-trial className="card">Free trial: mock exams and 10 AI requests a day until {new Date(me.trialUntil).toLocaleDateString()}.</p>}
    {tab==='Practice'&&idle&&<div className="card hello today"><h2>Welcome back, {me.user?.name?.split(' ')[0]} 👋</h2><div className="stats"><span><b>{me.streak}</b>day streak</span><span><b>{me.results.length}</b>recent tests</span><span><b>{me.results.length?Math.round(100*me.results.reduce((n,r)=>n+r.score/(r.total||1),0)/me.results.length)+'%':'–'}</b>average</span></div><small>{PLANS[me.plan].name} plan</small>
</div>}
    {tab==='Practice'&&idle&&<>
      <Plan me={me} target={target}/>
      <button className="main today big" onClick={()=>setView('start')}>Start practising →</button>
      {qs.length>0&&<div className="card act"><b>Continue where you stopped</b><p>{Object.keys(picked).length} of {qs.length} answered</p><button className="main" onClick={()=>setPaused(false)}>Continue test</button></div>}
      {duel&&<div className="card act"><b>⚔️ A friend challenged you</b><p>They scored {duel.score} of {duel.ids.length}. Can you beat it?</p><button className="main" disabled={busy} onClick={accept}>Accept challenge</button></div>}
      <div className="card goal today"><div className="ring" style={{'--p':Math.min(100,(me.today||0)*5)}}><b>{Math.min(me.today||0,20)}/20</b></div><div><b>{(me.today||0)>=20?'Daily goal done 🎉':'Today’s goal'}</b><p>{(me.today||0)>=20?'Come back tomorrow to grow your streak.':`${20-(me.today||0)} questions to go.`}</p></div></div>
      <div className="card grow"><b>Level {Math.floor((me.xp||0)/100)+1}</b> <small>{me.xp||0} XP</small><div className="track"><i style={{width:(me.xp||0)%100+'%'}}/></div><small>{100-(me.xp||0)%100} XP to the next level. Each correct answer is 1 XP.</small>
        <div className="badges">{[['🎯','First test',me.results.length>0],['🔥','3-day streak',me.streak>=3],['🏆','7-day streak',me.streak>=7],['⭐','Perfect score',me.results.some(r=>r.total>=10&&r.score===r.total)],['🧠','500 XP',me.xp>=500],['👑','2000 XP',me.xp>=2000]].map(([i,n,ok])=><span key={n} className={ok?'':'locked'}><i>{i}</i>{n}</span>)}</div></div>
      {(()=>{const n=me.results.length,out=n?Math.round(400*me.results.reduce((a,r)=>a+r.score/(r.total||1),0)/n):0;return <div className="board grow"><div><b>{n?out:'–'}</b><small>/400</small></div><p>{n?'Your recent practice average on the JAMB scale.':'Finish a test to see your score out of 400.'}</p></div>})()}
      {(()=>{const avg=me.results.length?Math.round(100*me.results.reduce((n,r)=>n+r.score/(r.total||1),0)/me.results.length):0,weak=me.strengths[0]?.subject;return <div className="card grow"><b>Your target: {target}%</b>
        <input type="range" min="40" max="100" step="5" aria-label="Target score" value={target} onChange={e=>{setTarget(Number(e.target.value));try{localStorage.setItem('target',e.target.value)}catch{}}}/>
        <div className="track"><i style={{width:Math.min(100,100*avg/target)+'%'}}/></div>
        <p>{!me.results.length?'Take one test to see where you stand.':avg>=target?`You’re averaging ${avg}%. Target reached! Raise it? 🚀`:`You’re averaging ${avg}%, ${target-avg} points to go.`}</p>
        {weak&&<button onClick={()=>{setF({...f,subject:weak,source:'bank',topic:''});setMsg(`${weak} selected. Scroll down and tap Start test.`)}}>Practise {weak}, your weakest</button>}</div>})()}
      <div className="card grow"><b>Offline practice</b><p>{pack.length?`${pack.length} questions saved on this phone.`:'Save questions now and practise without data.'}</p>
        <button disabled={busy} onClick={savePack}>Save {f.subject}</button> {pack.length>0&&<button className="main" onClick={()=>{play([...pack].sort(()=>Math.random()-0.5).slice(0,10),false);setF({...f,source:'bank',subject:'Offline pack'})}}>Practise offline</button>}</div>
      {missed.length>0&&<div className="card act today"><b>Smart revision</b><p>{due.length} due today, {missed.length} in your revision list. They return after 1, 3 and 7 days.</p><button disabled={!due.length} onClick={()=>{play(due.slice(0,10),false);setF({...f,source:'bank'})}}>Revise now</button></div>}
    </>}
    {tab==='Practice'&&idle&&me.daily&&<details className="card today"><summary>Question of the day: {me.daily.question}</summary><p>{me.daily.options.map((o,j)=>'ABCD'[j]+'. '+o).join('\n')}</p><details><summary>Show answer</summary><p>{'ABCD'[me.daily.answer]}. {me.daily.explanation}</p></details></details>}
    {tab==='Practice'&&idle&&me.assignments.filter(a=>a.leader_id!==me.user.id).map(a=><p key={a.id} className="card">Assignment: {a.task}</p>)}
    {me.news.map(n=><p key={n.id} className="card">{n.message}</p>)}
    {me.user?.role==='admin'&&<a href="/admin">Admin dashboard</a>}
    {tab==='Upgrade'&&<div className="card"><h2>Your plan: {PLANS[me.plan].name}</h2>{me.plan!=='free'&&<p>Active until {new Date(me.until).toLocaleDateString()}</p>}
      {Object.entries(PLANS).map(([k,x])=><div className="card" key={k}><b>{x.name}: ₦{x.price.toLocaleString()}</b><p>{x.perks}</p>{x.price>0&&<button className={plan===k?'on':''} onClick={()=>setPlan(k)}>{plan===k?'Selected':'Choose '+x.name}</button>}</div>)}
      {plan&&<><h3>Pay by bank transfer</h3><p>Send ₦{PLANS[plan].price.toLocaleString()} to {BANK.number}, {BANK.bank}, {BANK.name}. Then enter the sender’s account name below. Your plan starts after we confirm the money.</p>
      <input aria-label="Sender account name" placeholder="Name on the account you paid from" value={sender} onChange={e=>setSender(e.target.value)}/>
      <label>Payment screenshot<input type="file" accept="image/*" onChange={e=>e.target.files[0]&&shrink(e.target.files[0])}/></label>
      {proof&&<img src={proof} alt="Your screenshot" style={{maxWidth:160,display:'block'}}/>}
      <button className="main" disabled={busy||!proof} onClick={()=>run(async()=>{await api('pay',{plan,sender,proof});setProof('');setSender('');await load();setMsg('Received. Waiting for confirmation.')})}>I have paid</button></>}
      {me.payments.map(x=><p key={x.id}>#{x.id} {PLANS[x.plan]?.name}, ₦{x.amount}: {x.status}</p>)}</div>}
    {tab==='Notes'&&<div className="card"><h2>Study notes</h2>{!me.materials.length&&<p>No notes yet. Ask the AI tutor for a summary of any topic.</p>}
      {me.materials.map(m=><details key={m.id}><summary>{m.subject}: {m.title}</summary><p>{m.body.split(/(https:\/\/\S+)/).map((t,i)=>i%2?<a key={i} href={t} target="_blank" rel="noreferrer">{t}</a>:t)}</p></details>)}</div>}
    {tab==='Account'&&<div className="card"><h2>Account and study plan</h2>
      {!me.verified&&<div><p>Verify your email to use AI.</p><button disabled={busy} onClick={()=>run(async()=>{await api('verify-send');setMsg('Code sent. Check your email and spam.')})}>Send code</button>
        <input inputMode="numeric" placeholder="6-digit code" value={code} onChange={e=>setCode(e.target.value)}/><button onClick={()=>run(async()=>{await api('verify',{code});await load();setMsg('Email verified.')})}>Verify</button></div>}
      <input aria-label="Name" value={profile.name} onChange={edit('name')}/>
      <textarea aria-label="Study timetable" rows="6" placeholder="My timetable, e.g. Monday 5pm: Physics" value={profile.timetable} onChange={edit('timetable')}/>
      <label><input type="checkbox" style={{width:'auto'}} checked={profile.hidden} onChange={e=>setAcc({...acc,hidden:e.target.checked})}/> Hide me from the leaderboard</label>
      <label><input type="checkbox" checked={lite} onChange={e=>{setLite(e.target.checked);try{localStorage.setItem('lite',e.target.checked?'1':'')}catch{}}}/> Data saver: smaller photo uploads, no animations</label>
      <p>Invite a friend. When they verify their email and finish a test, you both get 2 extra AI requests a day (up to 10).</p>
      <a className="cta" target="_blank" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent(`Practise for your exam with me on ACADNEX: https://acadnex-indol.vercel.app/?ref=${me.ref}`)}>Invite a friend</a>
      <input aria-label="Your school" maxLength="40" placeholder="Your school’s full name" value={acc.school??me.school??''} onChange={e=>setAcc({...acc,school:e.target.value})}/>
      <label><input type="checkbox" checked={acc.remind??!!me.remind} onChange={e=>setAcc({...acc,remind:e.target.checked})}/> Email me a reminder when I haven’t practised today</label>
      <input type="password" placeholder="Current password" onChange={edit('old')}/><input type="password" placeholder="New password (leave empty to keep)" onChange={edit('password')}/>
      <button className="main" disabled={busy} onClick={()=>run(async()=>{await api('account',{...profile,old:acc.old,password:acc.password,remind:acc.remind,school:acc.school});await load();setMsg('Saved.')})}>Save changes</button></div>}
    {tab==='Group'&&<div className="card"><h2>Family and school groups</h2>
      {PLANS[me.plan].seats?<><p>Join code: <b>{me.joinCode||'none yet'}</b>. Members: {me.members.length} of {PLANS[me.plan].seats}.</p>
        <button onClick={()=>group({do:'code'},'New code created.')}>Create new code</button>
        <input placeholder="New assignment, e.g. Do a Physics test by Friday" value={task} onChange={e=>setTask(e.target.value)}/><button onClick={()=>{group({do:'assign',task},'Assignment sent.');setTask('')}}>Give assignment</button>
        {me.assignments.filter(a=>a.leader_id===me.user.id).map(a=><p key={a.id}>{a.task} <button onClick={()=>group({do:'unassign',task:a.id},'Removed.')}>Remove</button></p>)}
        {me.members.map(m=><p key={m.id}>{m.name} ({m.username}): {m.tests} tests, average {m.pct??0}%, last test {m.last?new Date(m.last).toLocaleDateString():'none'} <button onClick={()=>confirm('Remove this member?')&&group({do:'remove',member:m.id},'Removed.')}>Remove</button></p>)}</>
      :<p>To lead a group, choose Family Pack or School Pack under Upgrade.</p>}
      {me.leaderId?<><p>You are in {me.leader}’s group. They can see your name, username, number of tests, average score and last test date.</p><button onClick={()=>group({do:'leave'},'You left the group.')}>Leave group</button></>
      :<><p>Joining lets the group leader see your name, username, number of tests, average score and last test date.</p><input placeholder="Join code" value={join} onChange={e=>setJoin(e.target.value)}/><button onClick={()=>group({do:'join',code:join},'Joined.')}>Join group</button></>}
    </div>}
    {tab==='Study'&&<><TopicMap topics={me.topics}/><Aggregate/></>}
    {tab==='Study'&&<div className="card"><h2>Your 7-day plan</h2>
      {Array.from({length:7},(_,d)=>{const weak=me.strengths.length?me.strengths.map(s=>s.subject):['English','Mathematics'];return <p key={d}>Day {d+1}: revise {weak[d%weak.length]}, then take one practice test.</p>})}
      <h2>Flashcards</h2><button className="card" style={{width:'100%',minHeight:120}} onClick={()=>setFlip(!flip)}>{CARDS[card][flip?1:0]}</button>
      <button onClick={()=>{setCard((card+1)%CARDS.length);setFlip(false)}}>Next card</button></div>}
    {tab==='Challenge'&&<Challenge api={api}/>}
    {tab==='Support'&&<div className="card"><h2>Contact support</h2><textarea aria-label="Your message" value={help} onChange={e=>setHelp(e.target.value)}/><button className="main" disabled={busy} onClick={()=>send(help)}>Send</button>
      {me.tickets.map(t=><p key={t.id}><b>#{t.id}</b> {t.message}{'\n'}{t.reply?'Reply: '+t.reply:'Waiting for a reply'}</p>)}</div>}
    {tab==='Practice'&&(idle?<div className="card setup">
      <h2>What are we practising today?</h2>
      <div className="tiles">{[['English','Aa'],['Mathematics','π'],['Physics','⚡'],['Chemistry','⚗️'],['Biology','🧬'],['Economics','📊'],['Government','🏛️'],['Literature','📖']].map(([n,i])=><button key={n} aria-pressed={f.subject===n} onClick={()=>setF({...f,subject:n})}><i>{i}</i>{n}</button>)}</div>
      {field('exam',EXAMS)}{field('subject',SUBJECTS)}
      <select aria-label="source" value={f.source} onChange={e=>setF({...f,source:e.target.value})}><option value="ai">New AI practice questions</option><option value="bank">Practice bank (no AI limit)</option><option value="past" disabled={!me.hasPast}>Past questions{me.hasPast?'':' (coming soon)'}</option><option value="fix">Fix my weak topics</option><option value="liked">My saved questions</option></select>
      {f.source==='past'&&<input type="number" aria-label="Year" placeholder="Year (optional)" value={f.year||''} onChange={e=>setF({...f,year:e.target.value})}/>}
      {f.source==='ai'&&<input placeholder="Topic (optional), e.g. Organic chemistry" value={f.topic} onChange={e=>setF({...f,topic:e.target.value})}/>}
      <label><input type="checkbox" style={{width:'auto'}} checked={study} onChange={e=>setStudy(e.target.checked)}/> Study mode: show each answer right away</label><br/>
      <button className="main" disabled={busy} onClick={start}>{busy?'Preparing questions…':'Start test'}</button>
      <h3>Exam day trainer</h3><p>Strict and timed: no pause, no early answers. Uses your mock subjects below.</p><button className="main" disabled={busy} onClick={examDay}>Start exam day</button>
      <h3>JAMB mini mock</h3><p>English plus three subjects, about 40 AI questions.</p>
      {others.map((s,i)=><select key={i} aria-label={'Mock subject '+(i+2)} value={s} onChange={e=>setOthers(others.map((x,j)=>j===i?e.target.value:x))}>{SUBJECTS.slice(1).map(x=><option key={x}>{x}</option>)}</select>)}
      <button disabled={busy} onClick={startMock}>{busy?'Preparing…':'Start mini mock'}</button>{' '}<button disabled={busy} onClick={full}>Start full mock (180 questions, 2 hours)</button>
      <h3>Exam countdown</h3><input type="date" aria-label="Your exam date" value={date} onChange={e=>{setDate(e.target.value);try{localStorage.setItem('examDate',e.target.value)}catch{}}}/>
      {date&&<p>{Math.max(0,Math.ceil((new Date(date)-Date.now())/864e5))} days to your exam.</p>}
    </div>:<>
      <h2 className="timer">{done?`You scored ${score} of ${qs.length}`:`Time left ${Math.floor(Math.max(0,left)/60)}:${String(Math.max(0,left)%60).padStart(2,'0')}`}</h2>
      {!done&&!mock&&<button onClick={()=>setPaused(true)}>Pause and continue later</button>}
      {!done&&<><Calculator/><p>Keys: A to D to answer, N next, P or R previous, S submit, F flag.</p></>}
      {!done&&<nav aria-label="Questions">{qs.map((q,i)=><button key={q.id} className={(picked[i]!==undefined?'filled ':'')+(flag[q.id]?'flagged ':'')+(i===cur?'now':'')} aria-label={'Question '+(i+1)} onClick={()=>setCur(i)}>{i+1}</button>)}</nav>}
      {done&&<div className="card"><p>{score} right, {qs.filter((q,i)=>picked[i]!==undefined&&picked[i]!==q.answer).length} wrong, {qs.filter((q,i)=>picked[i]===undefined).length} skipped.</p>
        {score<qs.length&&<button onClick={()=>setBad(!bad)}>{bad?'Show all questions':'Show only the ones I failed'}</button>}</div>}
      {qs.map((q,i)=>(done?!bad||picked[i]!==q.answer:i===cur)&&<div className="card" key={q.id}>
        <small>{mock?q.subject+': ':''}{q.checked?'Checked by ACADNEX':q.source==='ai'?'AI practice question, check with your textbook':`${q.exam} ${q.year||''} past question`/* uploaded by admin */}</small>
        {done&&times[i]>0&&<small> · {times[i]} seconds</small>}
        <p><b>{i+1}. {q.question}</b></p>
        {shown(i)&&<p><small><a target="_blank" rel="noreferrer" href={'https://wa.me/2348083878507?text='+encodeURIComponent(`Please check question #${q.id}: ${q.question}`)}>Report this question</a></small></p>}
        {q.options.map((o,j)=><button key={j} disabled={shown(i)} className={'opt '+(picked[i]===j?'picked ':'')+(shown(i)?(j===q.answer?'right':picked[i]===j?'wrong':''):'')} onClick={()=>setPicked({...picked,[i]:j})}><i>{'ABCD'[j]}</i>{o}</button>)}
        {shown(i)&&picked[i]!==undefined&&picked[i]!==q.answer&&<button className="main" disabled={busy} onClick={()=>ask(`Explain in ${lang} why my answer is wrong and why the marked one is right. Question: ${q.question} I chose: ${q.options[picked[i]]}. Marked answer: ${q.options[q.answer]}`)}>Why did I get it wrong?</button>}
        {shown(i)&&<><p>{q.explanation}</p>{q.explanation&&<button onClick={()=>speak(q.explanation)}>🔊 Listen / stop</button>}<button disabled={busy} onClick={()=>ask(`Explain in ${lang} this: ${q.question} Options: ${q.options.join('; ')}. Marked answer: ${q.options[q.answer]}`)}>Ask the tutor</button>{' '}<select aria-label="Explanation language" style={{width:'auto'}} value={lang} onChange={e=>setLang(e.target.value)}>{['English','Pidgin','Yoruba','Hausa','Igbo'].map(x=><option key={x}>{x}</option>)}</select>{' '}</>}
        <button onClick={()=>run(async()=>{const r=await api('like',{q:q.id});setLiked({...liked,[q.id]:r.liked})})}>{liked[q.id]?'Saved':'Save'}</button>{' '}<button onClick={()=>speak(q)}>Read aloud</button>{' '}{!done&&<button onClick={()=>setFlag({...flag,[q.id]:!flag[q.id]})}>{flag[q.id]?'Unflag':'Flag'}</button>}{' '}{' '}<button disabled={busy} onClick={()=>send(`Please check question ${q.id}: ${q.question}`)}>Report question</button>
      </div>)}
      {!done&&<div className="dock"><button disabled={!cur} onClick={()=>setCur(cur-1)}>Previous</button><button className="main" onClick={()=>setSure(true)}>Submit</button><button disabled={cur>=qs.length-1} onClick={()=>setCur(cur+1)}>Next</button></div>}
      {!done&&sure&&<div className="sheet" role="dialog" aria-label="Submit test"><div className="card"><h2>Submit your test?</h2><p>{qs.length-Object.keys(picked).length} unanswered, {qs.filter(q=>flag[q.id]).length} flagged.</p><button onClick={()=>setSure(false)}>Go back</button> <button className="main" onClick={submit}>Yes, submit</button></div></div>}
      {done&&rival&&rival.key===qs.map(q=>q.id).sort().join()&&(()=>{const t=Object.values(times).reduce((a,b)=>a+b,0),d=score-rival.score||(rival.t?rival.t-t:0);return <div className="card hello"><h2>{d>0?'You won the battle! 🏆':d<0?'Your friend won this one':'It’s a draw 🤝'}</h2><p>You: {score} in {t}s. Friend: {rival.score}{rival.t?` in ${rival.t}s`:''}.</p></div>})()}
      {done&&mock&&<div className="card"><h2>Where your time went</h2>{Object.entries(times).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([i,t])=>qs[i]&&<p key={i}>Question {+i+1} ({qs[i].subject}): {t}s, {picked[i]===qs[i].answer?'correct':'missed'}</p>)}</div>}
      {done&&<button className="main" onClick={card_}>Share my score card</button>}
      {done&&<div className="card act"><h2>{score===qs.length?'Perfect! 🌟':score/qs.length>=0.7?'Strong work 💪':score/qs.length>=0.5?'Good, keep going 👍':'Every miss teaches you something 📘'}</h2>{qs.length<=40&&<a className="cta" target="_blank" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent(`I scored ${score}/${qs.length} on ACADNEX. Beat me: ${location.origin}/?c=${qs.map(q=>q.id).join('.')}&s=${score}&t=${Object.values(times).reduce((a,b)=>a+b,0)}`)}>Challenge a friend</a>}</div>}
      {done&&score<qs.length&&<button onClick={redo}>Redo the ones I failed</button>}{' '}
      {done&&<button className="main" onClick={()=>setQs([])}>New test</button>}
    </>)}
    {tab==='AI tutor'&&<Snap api={api}/>}
    {tab==='AI tutor'&&<div className="card">
      {!chat.length&&<p>Ask about any topic, for example “Explain osmosis”.</p>}
      {chat.map((m,i)=><p key={i} className={'msg '+m.role}>{m.content}{m.role==='assistant'&&<button aria-label="Listen or stop" onClick={()=>speak(m.content)}>🔊</button>}</p>)}
      <div>{['Explain osmosis simply','Quiz me on tenses','Teach me quadratic equations'].map(x=><button key={x} disabled={busy} onClick={()=>ask(x)}>{x}</button>)}</div>
      <form onSubmit={e=>{e.preventDefault();if(text.trim()&&!busy)ask(text)}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Type your question"/><button className="main" disabled={busy}>{busy?'Thinking…':'Ask'}</button></form>
    </div>}
    {tab==='Leaderboard'&&<p>Scores from real tests appear here. Finish one to join.</p>}
    {tab==='Leaderboard'&&<div className="card"><h2>School battle this week</h2>{!me.schools?.length&&<p>No school ranked yet. A school appears when 3 of its students score. Add yours under More, then Account.</p>}{me.schools?.map((x,i)=><p key={x.name} className="rank"><span>{['🥇','🥈','🥉'][i]||i+1} {x.name}</span><b>{x.points}</b></p>)}
      <a className="cta" target="_blank" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent('Let’s put our school on top of ACADNEX: https://acadnex-indol.vercel.app')}>Invite classmates</a></div>}
    {tab==='Leaderboard'&&<div className="card"><h2>Top points in the last 30 days</h2>{me.monthly.map((l,i)=><p key={i} className="rank"><span>{['🥇','🥈','🥉'][i]||i+1} {l.name}</span><b>{l.points}</b></p>)}<h2>Top points this week</h2>{me.leaders.map((l,i)=><p key={i} className="rank"><span>{['🥇','🥈','🥉'][i]||i+1} {l.name}</span><b>{l.points}</b></p>)}</div>}
    {tab==='Progress'&&!me.results.length&&<p className="card">No tests yet. Finish one and your progress shows here.</p>}
    {tab==='Progress'&&<div className={'card'+(me.results.length?'':' blank')}><p>Practice streak: {me.streak} day(s)</p>{me.results.length>0&&<p>Recent average: <b>{Math.round(100*me.results.reduce((a,r)=>a+r.score/(r.total||1),0)/me.results.length)}%</b> over your last {me.results.length} tests</p>}<button onClick={download}>Download report</button>{' '}<a href={'https://wa.me/?text='+encodeURIComponent(`My ACADNEX week:\n${me.results.filter(r=>Date.now()-new Date(r.created_at)<6048e5).map(r=>`${r.subject}: ${r.score}/${r.total}`).join('\n')||'No tests yet'}\nNeeds work: ${me.topics.slice(0,3).map(t=>t.topic).join(', ')||'nothing recorded'}`)} target="_blank" rel="noreferrer">Send weekly report on WhatsApp</a><h2>Weakest topics</h2>{me.topics.slice(0,10).map(t=><p key={t.subject+t.topic}>{t.subject}, {t.topic}: {t.pct}%</p>)}<h2>Weakest subjects first</h2>{me.strengths.map(s=><div key={s.subject}>{s.subject}: {s.pct}%<div className="track"><i style={{width:s.pct+'%'}}/></div></div>)}<h2>Your last tests</h2>{!me.results.length&&<p>Finish a test and it shows here.</p>}
      {me.results.map((r,i)=><p key={i}>{r.exam} {r.subject}: <b>{r.score}/{r.total}</b> on {new Date(r.created_at).toLocaleDateString()}</p>)}</div>}
  </main>;
}
