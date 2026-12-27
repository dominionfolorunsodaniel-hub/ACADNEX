import './globals.css';
export const metadata={title:'ACADNEX: Prepare Smarter. Achieve More.',description:'Exam practice, mocks and an AI study assistant.'};
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover'};
const hi=encodeURIComponent('Hi, I would like to say something about ACADNEX: ');
export default function Layout({children}){return <html lang="en"><body>{children}
  <footer><p>Need help or want to complain? Chat with us.</p>
    <a className="chat wa" href={'https://wa.me/2348083878507?text='+hi} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
    <a className="chat tg" href="https://t.me/COLDFX26" target="_blank" rel="noreferrer">Chat on Telegram</a></footer>
</body></html>}
