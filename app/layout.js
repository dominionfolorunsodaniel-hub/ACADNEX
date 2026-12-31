import './globals.css';
export const metadata={title:'ACADNEX: JAMB, WAEC & NECO Practice + AI Tutor',description:'Practise for JAMB, WAEC and NECO with timed CBT mocks, daily streaks and an AI tutor. Free to start.',
  metadataBase:new URL('https://acadnex-indol.vercel.app'),alternates:{canonical:'./'},
  icons:{icon:'/favicon.ico',apple:'/apple-icon.png'},
  openGraph:{title:'ACADNEX: Prepare Smarter. Achieve More.',description:'Practise for JAMB, WAEC, NECO and more.',siteName:'ACADNEX',type:'website',images:[{url:'/og.png',width:1200,height:630}]},
  twitter:{card:'summary_large_image',images:['/og.png']}};
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover'};
const hi=encodeURIComponent('Hi, I would like to say something about ACADNEX: ');
export default function Layout({children}){return <html lang="en" suppressHydrationWarning><body>
  <script dangerouslySetInnerHTML={{__html:"try{if(localStorage.getItem('me'))document.documentElement.dataset.in='1'}catch(e){}"}}/>{children}
  <footer><p>Need help or want to complain? Chat with us.</p>
    <a className="chat wa" href={'https://wa.me/2348083878507?text='+hi} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
    <a className="chat tg" href="https://t.me/COLDFX26" target="_blank" rel="noreferrer">Chat on Telegram</a></footer>
</body></html>}
