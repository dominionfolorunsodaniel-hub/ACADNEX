import {randomInt,randomBytes,createHash,timingSafeEqual} from 'crypto';
const same=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
const adminName=()=>(process.env.ADMIN_USERNAME||'').trim().toLowerCase();
import {sendMail} from '../../../lib/server';
import bcrypt from 'bcryptjs';
import {cookies} from 'next/headers';
import {db,setSession,userId,groq} from '../../../lib/server';
import {PLANS} from '../../../lib/plans';
export const maxDuration=60;
const out=(d,status=200)=>Response.json(d,{status});
const clip=(v,n=80)=>String(v||'').slice(0,n);
const valid=q=>q&&q.question&&Array.isArray(q.options)&&q.options.length===4&&[0,1,2,3].includes(q.answer);

export async function POST(req,{params}){
  try{
    const {action}=await params, b=await req.json(), sql=db();
    if(action==='register'){
      const email=clip(b.email,120).trim().toLowerCase(), pw=String(b.password||''), un=clip(b.username,20).trim().toLowerCase();
      if(!/^[a-z0-9_]{3,20}$/.test(un))return out({error:'Username: 3 to 20 letters, numbers or underscores.'},400);
      if(!b.name||!email.includes('@')||pw.length<8)return out({error:'Enter your name, a valid email and a password of 8+ characters.'},400);
      if(un===adminName())return out({error:'That username or email is taken.'},400);
      const ip='ip:'+(req.headers.get('x-forwarded-for')||'').split(',')[0];
      const [c]=await sql`select count(*)::int n from attempts where email=${ip} and at>now()-interval '1 hour'`;
      if(c.n>=20)return out({error:'Too many sign-ups from this network. Try later.'},429);
      await sql`insert into attempts(email) values(${ip})`;
      const [u]=await sql`insert into users(username,name,email,password) values(${un},${clip(b.name)},${email},${await bcrypt.hash(pw,10)}) on conflict do nothing returning id`;
      if(!u)return out({error:'That username or email is taken.'},400);
      if(Number(b.ref)>0)await sql`update users set referred_by=${Math.trunc(Number(b.ref))} where id=${u.id}`.catch(()=>{});
      await setSession(u.id);return out({ok:1});
    }
    if(action==='login'){
      const em=clip(b.username,20).trim().toLowerCase();
      const [a]=await sql`select count(*)::int n from attempts where email=${em} and at>now()-interval '15 minutes'`;
      if(a.n>=8)return out({error:'Too many tries. Wait 15 minutes.'},429);
      await sql`insert into attempts(email) values(${em})`;
      const ap=process.env.ADMIN_PASSWORD||'';
      if(em&&em===adminName()&&ap.length>=12&&same(String(b.password||''),ap)){
        await sql`update users set role='student' where role='admin' and username<>${em}`;
        const [adm]=await sql`insert into users(username,name,email,password,role,verified) values(${em},'Admin',${em+'@admin.invalid'},'!','admin',true) on conflict(username) do update set role='admin', password='!', verified=true returning id`;
        await setSession(adm.id);return out({ok:1});
      }
      const [u]=await sql`select * from users where username=${em}`;
      if(!u||!await bcrypt.compare(String(b.password||''),u.password))return out({error:'Wrong username or password.'},401);
      await sql`delete from attempts where email=${em}`;
      await setSession(u.id);return out({ok:1});
    }
    if(action==='send-code'){
      const [u]=await sql`select id,email from users where username=${clip(b.username,20).trim().toLowerCase()}`;
      if(u){
        const code=String(randomInt(100000,1000000));
        const [ok]=await sql`insert into codes(user_id,hash,expires) values(${u.id},${await bcrypt.hash(code,10)},now()+interval '10 minutes') on conflict(user_id) do update set hash=excluded.hash, expires=excluded.expires, tries=0, sent=now() where codes.sent<now()-interval '2 minutes' returning user_id`;
        if(ok)await sendMail(u.email,'Your ACADNEX code',`Your password reset code is ${code}. It expires in 10 minutes. If you did not ask for it, ignore this email.`);
      }
      return out({ok:1});
    }
    if(action==='reset'){
      const pw=String(b.password||'');
      if(pw.length<8)return out({error:'The new password needs 8+ characters.'},400);
      const [c]=await sql`update codes set tries=tries+1 where user_id=(select id from users where username=${clip(b.username,20).trim().toLowerCase()}) and expires>now() and tries<5 returning user_id,hash`;
      if(!c||!await bcrypt.compare(String(b.code||'').trim(),c.hash))return out({error:'Wrong or expired code.'},400);
      await sql`update users set password=${await bcrypt.hash(pw,10)}, verified=true where id=${c.user_id}`;
      await sql`delete from codes where user_id=${c.user_id}`;
      await setSession(c.user_id);return out({ok:1});
    }
    const id=await userId();
    if(action==='logout'){(await cookies()).delete('s');return out({ok:1})}
    if(!id)return out({error:'Please log in.'},401);
    const [acct]=await sql`select case when u.plan_until>now() then u.plan else 'free' end as plan, u.plan_until, u.verified, u.email, u.join_code, u.leader_id, u.trial_until, coalesce(u.trial_until>now(),false) as trial, l.name as leader, case when l.plan_until>now() then l.plan end as gplan from users u left join users l on l.id=u.leader_id where u.id=${id}`;
    const group=PLANS[acct.gplan]?.seats?PLANS[acct.gplan]:null;
    const [bonus]=await sql`select (select count(*) from users f where f.referred_by=${id} and f.verified and exists(select 1 from results r where r.user_id=f.id))::int + (select count(*) from users me where me.id=${id} and me.referred_by is not null and me.verified and exists(select 1 from results r where r.user_id=me.id))::int as n`.catch(()=>[]);
    const quota=Math.min(10,2*(bonus?.n||0))+Math.max((PLANS[acct.plan]||PLANS.free).ai, group?.memberAi||0, acct.trial?10:0), subscriber=acct.plan!=='free'||!!group, paid=subscriber||acct.trial, seats=PLANS[acct.plan]?.seats;
    if(action==='group'){
      if(b.do==='code'&&seats)await sql`update users set join_code=${randomBytes(4).toString('hex')} where id=${id}`;
      if(b.do==='join'){
        const [l]=await sql`select id,plan from users where join_code=${clip(b.code,8).trim().toLowerCase()} and plan_until>now() and id<>${id}`;
        if(!l||!PLANS[l.plan]?.seats)return out({error:'That code is not active.'},400);
        const [j]=await sql`update users set leader_id=${l.id} where id=${id} and (select count(*) from users where leader_id=${l.id})<${PLANS[l.plan].seats} returning id`;
        if(!j)return out({error:'That group is full.'},400);
      }
      if(b.do==='assign'&&seats&&String(b.task||'').trim())await sql`insert into assignments(leader_id,task) values(${id},${clip(b.task,300)})`;
      if(b.do==='unassign')await sql`delete from assignments where id=${b.task|0} and leader_id=${id}`;
      if(b.do==='leave')await sql`update users set leader_id=null where id=${id}`;
      if(b.do==='remove')await sql`update users set leader_id=null where id=${b.member|0} and leader_id=${id}`;
      return out({ok:1});
    }
    if(action==='verify-send'){
      const code=String(randomInt(100000,1000000));
      const [ok]=await sql`insert into codes(user_id,hash,expires) values(${id},${await bcrypt.hash(code,10)},now()+interval '10 minutes') on conflict(user_id) do update set hash=excluded.hash, expires=excluded.expires, tries=0, sent=now() where codes.sent<now()-interval '2 minutes' returning user_id`;
      if(!ok)return out({error:'Wait 2 minutes before asking for another code.'},429);
      return await sendMail(acct.email,'Verify your ACADNEX email',`Your code is ${code}. It expires in 10 minutes.`)?out({ok:1}):out({error:'The email could not be sent. Try again later.'},502);
    }
    if(action==='verify'){
      const [c]=await sql`update codes set tries=tries+1 where user_id=${id} and expires>now() and tries<5 returning hash`;
      if(!c||!await bcrypt.compare(String(b.code||'').trim(),c.hash))return out({error:'Wrong or expired code.'},400);
      await sql`update users set verified=true where id=${id}`;await sql`delete from codes where user_id=${id}`;return out({ok:1});
    }
    if(action==='full'){
      if(!paid)return out({error:'The full mock is for paid plans. See Upgrade.'},403);
      let all=[];
      for(const [i,s] of ['English',...(b.others||[]).slice(0,3)].entries()){
        const need=i?40:60, rows=await sql`select * from questions where subject=${clip(s,40)} order by random() limit ${need}`;
        if(rows.length<need)return out({error:`Not enough ${s} questions yet for a full mock (${rows.length} of ${need}). Try the mini mock.`},400);
        all=all.concat(rows);
      }
      return out({questions:all});
    }
    if(action==='pay'){
      const plan=PLANS[b.plan], sender=clip(b.sender).trim();
      if(!plan?.price||!sender)return out({error:'Choose a plan and enter the name on the account you paid from.'},400);
      const proof=String(b.proof||'');
      if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(proof)||proof.length>900000)return out({error:'Attach a screenshot of your transfer.'},400);
      const [p]=await sql`insert into payments(user_id,plan,amount,sender,proof) values(${id},${b.plan},${plan.price},${sender},${proof}) on conflict do nothing returning id`;
      if(p&&process.env.ADMIN_EMAIL)await sendMail(process.env.ADMIN_EMAIL,'ACADNEX payment to confirm',`${sender} says they paid NGN ${plan.price}. Check your bank, then open /admin.`).catch(console.error);
      return p?out({ok:1}):out({error:'You already have a payment waiting for approval.'},400);
    }
    if(action==='me'){
      const payments=await sql`select id,plan,amount,status,created_at from payments where user_id=${id} order by id desc limit 10`;
      const [user]=await sql`select id,name,role,timetable,hidden from users where id=${id}`;
      const results=await sql`select exam,subject,score,total,created_at from results where user_id=${id} order by id desc limit 20`;
      const leaders=await sql`select split_part(u.name,' ',1) as name, sum(r.score)::int as points from (select user_id,least(sum(score),100) as score from results where created_at>now()-interval '7 days' group by user_id,(created_at at time zone 'Africa/Lagos')::date) r join users u on u.id=r.user_id where u.hidden is not true group by u.id order by points desc limit 10`;
      const strengths=await sql`select subject, round(100.0*sum(score)/nullif(sum(total),0))::int as pct from results where user_id=${id} group by subject order by pct`;
      const tickets=await sql`select id,message,reply from tickets where user_id=${id} order by id desc limit 10`;
      const news=await sql`select id,message from announcements order by id desc limit 3`;
      const monthly=await sql`select split_part(u.name,' ',1) as name, sum(r.score)::int as points from (select user_id,least(sum(score),100) as score from results where created_at>now()-interval '30 days' group by user_id,(created_at at time zone 'Africa/Lagos')::date) r join users u on u.id=r.user_id where u.hidden is not true group by u.id order by points desc limit 10`;
      const days=(await sql`select distinct ((now() at time zone 'Africa/Lagos')::date - (created_at at time zone 'Africa/Lagos')::date) as ago from results where user_id=${id} order by ago`).map(d=>Number(d.ago));
      let streak=0; for(let want=days[0]===1?1:0; days.includes(want); want++)streak++;
      const materials=await sql`select id,subject,title,body from materials order by subject,id limit 200`;
      const topics=await sql`select subject,topic,round(100.0*sum(score)/nullif(sum(total),0))::int as pct from topic_results where user_id=${id} group by subject,topic order by pct limit 200`;
      const members=seats?await sql`select u.id,u.name,u.username,count(r.id)::int as tests,round(100.0*sum(r.score)/nullif(sum(r.total),0))::int as pct,max(r.created_at) as last from users u left join results r on r.user_id=u.id where u.leader_id=${id} group by u.id order by u.name`:[];
      const assignments=await sql`select id,task,leader_id from assignments where leader_id=${id} or leader_id=${acct.leader_id} order by id desc limit 10`;
      const [daily]=await sql`select question,options,answer,explanation from questions where source='ai' order by md5(id::text||current_date::text) limit 1`;
      const [stat]=await sql`select coalesce(sum(score),0)::int as xp, coalesce(sum(total) filter (where (created_at at time zone 'Africa/Lagos')::date=(now() at time zone 'Africa/Lagos')::date),0)::int as today from results where user_id=${id}`;
      const [pref]=await sql`select remind from users where id=${id}`.catch(()=>[]);
      const [sch]=await sql`select school from users where id=${id}`.catch(()=>[]);
      const schools=await sql`select u.school as name, sum(r.score)::int as points from (select user_id,least(sum(score),100) as score from results where created_at>=(date_trunc('week',now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos') group by user_id,(created_at at time zone 'Africa/Lagos')::date) r join users u on u.id=r.user_id where u.school<>'' group by u.school having count(distinct u.id)>=3 order by points desc limit 10`.catch(()=>[]);
      const likes=(await sql`select question_id from likes where user_id=${id}`).map(r=>r.question_id);
      const [past]=await sql`select exists(select 1 from questions where source='past') as has`;
      return out({ref:id,school:sch?.school||'',schools,remind:!!pref?.remind,xp:stat.xp,today:stat.today,likes,assignments,daily,hasPast:past.has,trialUntil:acct.trial?acct.trial_until:null,members,joinCode:acct.join_code,leader:acct.leader,leaderId:acct.leader_id,topics,verified:acct.verified,monthly,streak,materials,payments,plan:acct.plan,until:acct.plan_until,tickets,news,user,results,leaders,strengths});
    }
    const perTen=subscriber?15:5, siteCap=Number(process.env.AI_DAILY_CAP)||500;
    const useAI=async()=>{
      const [t]=await sql`select coalesce(sum(ai_used),0)::int as n from users where ai_day=current_date`;
      if(t.n>=siteCap)return false;
      return (await sql`update users set ai_used=case when ai_day=current_date then ai_used+1 else 1 end, ai_day=current_date,
        burst=case when burst_start>now()-interval '10 minutes' then burst+1 else 1 end,
        burst_start=case when burst_start>now()-interval '10 minutes' then burst_start else now() end
        where id=${id} and (ai_day is distinct from current_date or ai_used<${quota}) and (burst_start is null or burst_start<=now()-interval '10 minutes' or burst<${perTen}) returning id`).length;
    };
    const limit=()=>out({error:`AI limit reached. You get ${quota} a day and ${perTen} every 10 minutes. Try later, or use the practice bank.`},429);
    if(action==='quiz'){
      const exam=clip(b.exam,10), subject=clip(b.subject,40), n=10;
      if(b.source==='link'){const ids=(Array.isArray(b.ids)?b.ids:[]).map(Number).filter(Number.isInteger).slice(0,40);return out({questions:await sql`select * from questions where id=any(${ids})`})}
      if(b.source==='past')return out({questions:await sql`select * from questions where source='past' and exam=${exam} and subject=${subject} and (${b.year|0}=0 or year=${b.year|0}) order by random() limit ${n}`});
      if(b.source==='fix'){
        const rows=await sql`select q.* from questions q join (select subject,topic from topic_results where user_id=${id} group by subject,topic having sum(score)<0.7*sum(total)) w on w.subject=q.subject and w.topic=q.topic order by random() limit ${n}`;
        return rows.length?out({questions:rows}):out({error:'No weak topics to fix yet. Take an AI practice test first.'},400);
      }
      if(b.source==='bank')return out({questions:await sql`select * from questions where source='ai' and subject=${subject} order by random() limit ${n}`});
      if(b.source==='liked')return out({questions:await sql`select q.* from questions q join likes l on l.question_id=q.id where l.user_id=${id} order by random() limit ${n}`});
      if(b.mock&&!paid)return out({error:'The mini mock is for paid plans. See Upgrade.'},403);
      if(!acct.verified)return out({error:'Verify your email to use AI. See the Account tab.'},403);
      if(!await useAI())return limit();
      const raw=await groq([{role:'system',content:'You write original exam practice questions for students preparing for the named exam, mostly Nigerian. Never claim they are real past questions. Plain text, no LaTeX. Check every answer. Reply as JSON: {"questions":[{"question":"","options":["","","",""],"answer":0,"explanation":"","topic":""}]} where answer is the index of the correct option.'},
        {role:'user',content:`${n} ${exam} ${subject} questions. Topic: ${clip(b.topic)||'mixed syllabus'}.`}],true);
      const saved=[];
      for(const q of JSON.parse(raw).questions.filter(valid)){
        const [r]=await sql`insert into questions(exam,subject,source,question,options,answer,explanation,topic) values(${exam},${subject},'ai',${q.question},${JSON.stringify(q.options)},${q.answer},${q.explanation||''},${clip(q.topic,60)}) returning *`;
        saved.push(r);
      }
      return out({questions:saved});
    }
    if(action==='account'){
      if(String(b.name||'').trim())await sql`update users set name=${clip(b.name)} where id=${id}`;
      await sql`update users set timetable=${clip(b.timetable,2000)}, hidden=${!!b.hidden} where id=${id}`;
      if(typeof b.remind==='boolean')await sql`update users set remind=${b.remind} where id=${id}`;
      if(typeof b.school==='string')await sql`update users set school=${b.school.trim().replace(/\s+/g,' ').toUpperCase().slice(0,40)} where id=${id}`;
      if(b.password){
        const [u]=await sql`select password from users where id=${id}`;
        if(String(b.password).length<8||!await bcrypt.compare(String(b.old||''),u.password))return out({error:'Check your current password. The new one needs 8+ characters.'},400);
        await sql`update users set password=${await bcrypt.hash(String(b.password),10)} where id=${id}`;
      }
      return out({ok:1});
    }
    if(action==='challenge'){
      const [{week}]=await sql`select to_char(date_trunc('week',now() at time zone 'Africa/Lagos'),'YYYY-MM-DD') as week`;
      const set=await sql`select id,question,options,answer from questions where source='ai' or checked order by md5(id::text||${week}) limit 10`;
      if(b.answers)await sql`insert into challenge_scores values(${id},${week},${set.filter(q=>b.answers[q.id]===q.answer).length}) on conflict do nothing`;
      const [me]=await sql`select score from challenge_scores where user_id=${id} and week=${week}`;
      const schools=await sql`select l.name, sum(c.score)::int as points from challenge_scores c join users u on u.id=c.user_id join users l on l.id=coalesce(u.leader_id,u.id) where c.week=${week} and l.plan='school' and l.plan_until>now() group by l.id order by points desc limit 10`;
      return out({mine:me?me.score:null,questions:set.map(({answer,...q})=>q),schools});
    }
    if(action==='ticket'){
      if(!String(b.message||'').trim())return out({error:'Write your message first.'},400);
      await sql`insert into tickets(user_id,message) values(${id},${clip(b.message,1000)})`;return out({ok:1});
    }
    if(action==='like'){
      const [d]=await sql`delete from likes where user_id=${id} and question_id=${b.q} returning 1`;
      if(!d)await sql`insert into likes values(${id},${b.q})`;
      return out({liked:!d});
    }
    if(action==='result'){
      // marked here, so a phone cannot send its own score
      const picks=new Map((Array.isArray(b.answers)?b.answers:[]).slice(0,180).map(([q,c])=>[Number(q),c]));
      const ids=[...picks.keys()].filter(Number.isInteger);
      const rows=await sql`select id,subject,topic,answer from questions where id=any(${ids})`;
      if(!rows.length)return out({ok:1});
      const topics={};let score=0;
      for(const q of rows){const hit=picks.get(q.id)===q.answer?1:0;score+=hit;
        if(q.topic){const t=topics[q.subject+'|'+q.topic]||={subject:q.subject,topic:q.topic,score:0,total:0};t.total++;t.score+=hit}}
      await sql`insert into results(user_id,exam,subject,score,total) values(${id},${clip(b.exam,10)},${clip(b.subject,40)},${score},${rows.length})`;
      for(const t of Object.values(topics))await sql`insert into topic_results values(${id},${t.subject},${t.topic},${t.score},${t.total})`;
      return out({ok:1});
    }
    if(action==='snap'){
      if(!acct.verified)return out({error:'Verify your email to use AI. See the Account tab.'},403);
      const image=String(b.image||'');
      if(!image.startsWith('data:image/jpeg;base64,')||image.length>2500000)return out({error:'Use a smaller, clear photo.'},400);
      if(!await useAI())return limit();
      const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.GROQ_API_KEY}`,'Content-Type':'application/json'},
        body:JSON.stringify({model:process.env.GROQ_VISION_MODEL||'qwen/qwen3.8-27b',max_completion_tokens:3000,messages:[{role:'user',content:[{type:'text',text:'You tutor Nigerian exam students. Solve only the school question in this photo, step by step in simple English. If it is unclear or not a school question, say so. Do not identify people.'},{type:'image_url',image_url:{url:image}}]}]})});
      if(!r.ok){console.error(await r.text());return out({error:'Could not read the photo. Try again.'},502)}
      return out({reply:(await r.json()).choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/g,'').trim()});
    }
    if(action==='tutor'){
      if(!acct.verified)return out({error:'Verify your email to use AI. See the Account tab.'},403);
      if(!await useAI())return limit();
      const history=(b.messages||[]).slice(-8).map(m=>({role:m.role==='assistant'?'assistant':'user',content:clip(m.content,2000)}));
      return out({reply:await groq([{role:'system',content:'You are a patient tutor for WAEC, NECO and JAMB students, many of them teenagers. Explain step by step in simple English, or in Pidgin, Yoruba, Hausa or Igbo if the student asks, plain text. Keep it age appropriate and admit when unsure.'},...history])});
    }
    return out({error:'Not found'},404);
  }catch(e){console.error(e);
    try{
      const sql=db(), [recent]=await sql`select 1 from attempts where email='alert' and at>now()-interval '1 hour'`;
      if(!recent&&process.env.ADMIN_EMAIL){await sql`insert into attempts(email) values('alert')`;await sendMail(process.env.ADMIN_EMAIL,'ACADNEX error',String(e.message).slice(0,300))}
    }catch(x){console.error(x)}
    return out({error:'Something went wrong. Please try again.'},500)}
}
