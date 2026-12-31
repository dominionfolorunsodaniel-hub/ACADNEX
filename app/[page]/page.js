import {notFound} from 'next/navigation';
const P={
about:['About ACADNEX','An independent exam preparation platform for students in Nigeria and beyond.'],
privacy:['Privacy Policy','We store your name, email, hashed password, scores, saved questions, support messages, payment sender names and screenshots (deleted once we approve or reject) and your study plan. If you join a group, its leader sees your name, username, test count, average score and last test date. Tutor questions go to Groq, our AI provider, and Brevo sends your reset codes, so leave out personal details. Your first name and weekly points appear on the leaderboard. Contact support to see or delete your data. If you use them, we also receive your name and email from Google sign-in, send question photos to Groq to be read (we do not save them), and store your school name and who invited you.'],
terms:['Terms and Conditions','Use ACADNEX for your own study. Do not share accounts, cheat on rankings, attack the service or copy its content in bulk. We may suspend accounts that do. The service is provided as is.'],
cookies:['Cookie Policy','We use one essential cookie to keep you logged in. Your browser also stores an unfinished test and your exam date. We use no advertising cookies.'],
refunds:['Refund Policy','If you paid and your plan was not activated, or you paid twice or the wrong amount, contact support with your transfer receipt. We will activate the plan or refund the extra money.'],
disclaimer:['Academic Disclaimer','ACADNEX is not affiliated with WAEC, NECO, JAMB or any examination body. AI questions and explanations can be wrong. No score or admission is guaranteed.'],
copyright:['Copyright Policy','To report content that you believe infringes your rights, contact support and identify it. We will review and remove infringing material.']};
export async function generateMetadata({params}){const p=P[(await params).page];return p?{title:p[0]+' | ACADNEX',description:p[1].slice(0,155)}:{}}
export default async function Page({params}){const p=P[(await params).page];if(!p)notFound();return <main><h1>{p[0]}</h1><p>{p[1]}</p><a href="/">Back</a></main>}
