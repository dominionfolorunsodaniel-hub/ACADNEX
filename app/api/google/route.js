import {randomBytes} from 'crypto';
import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {decodeJwt} from 'jose';
import {db,setSession} from '../../../lib/server';
export async function GET(req){
  const url=new URL(req.url),id=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,secret=process.env.GOOGLE_CLIENT_SECRET;
  const home=()=>NextResponse.redirect(new URL('/',url)),redirect_uri=url.origin+'/api/google';
  if(!id||!secret)return home();
  const jar=await cookies(),code=url.searchParams.get('code');
  if(!code){
    if(url.searchParams.get('error'))return home();
    const state=randomBytes(16).toString('hex');
    jar.set('g',state,{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:600});
    return NextResponse.redirect('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:id,redirect_uri,response_type:'code',scope:'openid email profile',state}));
  }
  try{
    if(!url.searchParams.get('state')||url.searchParams.get('state')!==jar.get('g')?.value)return home();
    const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({code,client_id:id,client_secret:secret,redirect_uri,grant_type:'authorization_code'})});
    const g=decodeJwt((await r.json()).id_token); // received directly from Google
    if(!g.email_verified)return home();
    const email=g.email.toLowerCase(),sql=db();
    let [u]=await sql`select id,role,verified from users where email=${email}`;
    if(u?.role==='admin')return home();
    // an unverified account may have been made by someone else with this email: drop its password
    if(u&&!u.verified)await sql`update users set password='!', verified=true where id=${u.id}`;
    if(!u){const un=(email.split('@')[0].replace(/[^a-z0-9_]/g,'').slice(0,12)||'student')+'_'+randomBytes(3).toString('hex');
      [u]=await sql`insert into users(username,name,email,password,verified) values(${un},${String(g.name||'Student').slice(0,80)},${email},'!',true) returning id`;}
    await setSession(u.id);
  }catch(e){console.error(e)}
  return home();
}
