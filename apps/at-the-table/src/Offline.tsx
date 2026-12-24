import {useEffect,useState} from 'react';

type InstallEvent=Event&{prompt:()=>Promise<void>};
export function Offline({home}:{home:boolean}){
 const [install,setInstall]=useState<InstallEvent>();
 const [status,setStatus]=useState('Checking offline availability…');
 useEffect(()=>{
  function offer(e:Event){e.preventDefault();setInstall(e as InstallEvent)}
  window.addEventListener('beforeinstallprompt',offer);
  if(import.meta.env.PROD&&'serviceWorker' in navigator){
   navigator.serviceWorker.register('./sw.js').then(async registration=>{
    const worker=registration.installing;
    worker?.addEventListener('statechange',()=>{
     if(worker.state==='redundant'&&!registration.active)setStatus('Offline download failed. Reconnect and reload to try again.');
    });
    await navigator.serviceWorker.ready;
    setStatus('Lessons and prayer texts are ready offline.');
   }).catch(()=>setStatus('Offline storage is unavailable in this browser.'));
  }else setStatus('Offline access requires the installed build in a supported browser.');
  return ()=>window.removeEventListener('beforeinstallprompt',offer);
 },[]);
 if(!home)return null;
 return <details className="offline" lang="en"><summary>Install &amp; offline access</summary>
  <p role="status">{status}</p>
  <p>Use your browser’s Install or Add to Home Screen option. On iPhone or iPad, open Share and choose Add to Home Screen.</p>
  {install&&<button onClick={()=>{void install.prompt();setInstall(undefined)}}>Install At the Table</button>}
  <p>Audio, videos, external readings and the guided Rosary player need a connection. <a href="#prayer/prayers">Read prayers offline →</a></p>
 </details>;
}
