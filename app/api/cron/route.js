import {db,sendMail} from '../../../lib/server';
export const maxDuration=60;
export async function GET(req){
  if(!process.env.CRON_SECRET||req.headers.get('authorization')!==`Bearer ${process.env.CRON_SECRET}`)return new Response('No',{status:401});
  const rows=await db()`select email from users where verified and (
    (plan_until>now()+interval '2 days' and plan_until<=now()+interval '3 days') or
    (plan='free' and trial_until>now()+interval '1 day' and trial_until<=now()+interval '2 days')) limit 100`;
  for(const u of rows)await sendMail(u.email,'Your ACADNEX access ends soon','Your plan or free trial ends in a few days. Log in and open Upgrade to keep your access.').catch(console.error);
  return Response.json({sent:rows.length});
}
