'use client';
export default function Error({error,reset}){return <main style={{textAlign:'center'}}><h1>Something went wrong</h1><p>Your saved work on this phone is still there.</p>
  <button className="main" onClick={reset}>Try again</button><p><a href={'https://wa.me/2348083878507?text='+encodeURIComponent('ACADNEX error: '+String(error?.message).slice(0,200))}>Report it on WhatsApp</a></p></main>}
