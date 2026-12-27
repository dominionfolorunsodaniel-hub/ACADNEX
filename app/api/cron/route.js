import {db,sendMail} from '../../../lib/server';
export const maxDuration=60;
export async function GET(req){
  if(!process.env.CRON_SECRET||req.headers.get('authorization')!==`Bearer ${process.env.CRON_SECRET}`)return new Response('No',{status:401});
  const rows=await db()`select email from users where verified and (
    (plan_until>now()+interval '2 days' and plan_until<=now()+interval '3 days') or
    (plan='free' and trial_until>now()+interval '1 day' and trial_until<=now()+interval '2 days')) limit 100`;
  for(const u of rows)await sendMail(u.email,'Your ACADNEX access ends soon','Your plan or free trial ends in a few days. Log in and open Upgrade to keep your access.').catch(console.error);
  const idle=await db()`select email from users u where u.verified and u.remind and not exists(select 1 from results r where r.user_id=u.id and (r.created_at at time zone 'Africa/Lagos')::date=(now() at time zone 'Africa/Lagos')::date) limit 100`.catch(e=>{console.error(e);return []});
  for(const u of idle)await sendMail(u.email,'Your ACADNEX practice is waiting','A few questions today keeps your streak going. To stop these reminders, log in, open More, then Account, untick the reminder and save.').catch(console.error);
  return Response.json({sent:rows.length,reminded:idle.length});
}
