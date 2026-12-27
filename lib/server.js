import {neon} from '@neondatabase/serverless';
import {SignJWT,jwtVerify} from 'jose';
import {cookies} from 'next/headers';

export const db=()=>neon(process.env.DATABASE_URL);
const key=()=>{const s=process.env.AUTH_SECRET;if(!s||s.length<32)throw new Error('AUTH_SECRET missing');return new TextEncoder().encode(s)};

export async function setSession(id){
  const t=await new SignJWT({id}).setProtectedHeader({alg:'HS256'}).setExpirationTime('7d').sign(key());
  (await cookies()).set('s',t,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});
}
export async function userId(){
  try{return (await jwtVerify((await cookies()).get('s').value,key())).payload.id}catch{return null}
}
export async function groq(messages,json){
  const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',
    headers:{Authorization:`Bearer ${process.env.GROQ_API_KEY}`,'Content-Type':'application/json'},
    body:JSON.stringify({model:process.env.GROQ_MODEL||'openai/gpt-oss-120b',messages,max_completion_tokens:4000,...(json&&{response_format:{type:'json_object'}})})});
  if(!r.ok){console.error(await r.text());throw new Error('AI is busy')}
  return (await r.json()).choices[0].message.content;
}
export async function sendMail(to,subject,textContent){
  const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({sender:{name:'ACADNEX',email:process.env.BREVO_SENDER},to:[{email:to}],subject,textContent})});
  if(!r.ok)console.error('Brevo',await r.text());
  return r.ok;
}
