import {PLANS} from '../../../lib/plans';
import bcrypt from 'bcryptjs';
import {db,userId,sendMail} from '../../../lib/server';
export async function POST(req){
  try{
    const sql=db(), id=await userId();
    const [u]=id?await sql`select role from users where id=${id}`:[];
    if(u?.role!=='admin')return Response.json({error:'Admins only.'},{status:403});
    const b=await req.json();
    if(b.do==='announce'&&b.text)await sql`insert into announcements(message) values(${String(b.text).slice(0,500)})`;
    if(b.do==='reply')await sql`update tickets set reply=${String(b.text).slice(0,1000)} where id=${b.id}`;
    if(b.do==='reset'){
      if(String(b.password||'').length<8)return Response.json({error:'Password needs 8+ characters.'},{status:400});
      await sql`update users set password=${await bcrypt.hash(b.password,10)} where id=${b.id}`;
    }
    if(b.do==='reject')await sql`update payments set status='rejected', proof=null where id=${b.id} and status='pending'`;
    if(b.do==='approve'){
      const [p]=await sql`select plan from payments where id=${b.id} and status='pending'`;
      if(p)await sql`with done as (update payments set status='approved', proof=null where id=${b.id} and status='pending' returning user_id,plan) update users u set plan=done.plan, plan_until=(case when u.plan=done.plan then greatest(coalesce(u.plan_until,now()),now()) else now() end)+make_interval(months=>${PLANS[p.plan].months}) from done where u.id=done.user_id`;
      const [to]=await sql`select u.email from users u join payments p on p.user_id=u.id where p.id=${b.id}`;
      if(p&&to)await sendMail(to.email,'Your ACADNEX plan is active','We confirmed your payment. Log in to use your plan.').catch(console.error);
    }
    if(b.do==='note'){
      const [head,...body]=String(b.text).split('\n'), [subject,...title]=head.split(':');
      if(!title.length||!body.join('').trim())return Response.json({error:'First line: Subject: Title. Then the note.'},{status:400});
      await sql`insert into materials(subject,title,body) values(${subject.trim()},${title.join(':').trim()},${body.join('\n')})`;
    }
    if(b.do==='delete'){const n=parseInt(b.text,10)||0;await sql`delete from likes where question_id=${n}`;await sql`delete from questions where id=${n}`}
    if(b.do==='export'){
      return Response.json({data:{users:await sql`select id,username,name,email,plan,plan_until from users`,questions:await sql`select * from questions`,materials:await sql`select * from materials`,payments:await sql`select id,user_id,plan,amount,sender,status,created_at from payments`}});
    }
    if(b.do==='check')await sql`update questions set checked=true where id=${parseInt(b.text,10)||0}`;
    if(b.do==='upload')for(const q of JSON.parse(b.text).slice(0,500)){
      if(!q.question||!q.exam||!q.subject||q.options?.length!==4||![0,1,2,3].includes(q.answer))continue;
      await sql`insert into questions(exam,subject,year,source,question,options,answer,explanation,topic) values(${q.exam},${q.subject},${q.year||null},'past',${q.question},${JSON.stringify(q.options)},${q.answer},${q.explanation||''},${q.topic||null})`;
    }
    const [stats]=await sql`select (select count(*) from users) students,(select count(*) from questions) questions,(select count(*) from results) tests`;
    const students=await sql`select id,name,username,email from users order by id desc limit 50`;
    const tickets=await sql`select id,message,reply from tickets order by (reply is not null), id desc limit 30`;
    const payments=await sql`select p.id,p.plan,p.amount,p.sender,p.proof,u.email from payments p join users u on u.id=p.user_id where p.status='pending' order by p.id`;
    return Response.json({payments,stats,students,tickets});
  }catch(e){console.error(e);return Response.json({error:'That did not work. Check your input.'},{status:500})}
}
