import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useLanguage} from '../Language';
import recordings from '../generated/narration.json';
import {createTour,type TourState,type TourAction} from './tour';
import type {Chapel, Station} from './chapel';
import './spatial.css';

const copy = {
  en: {entry:'Spatial', title:'The chapel', exit:'Exit', ambo:'Ambo', altar:'Altar', center:'Face the altar',
    hint:'Drag to look around, or use the arrow keys.', loading:'Opening the chapel…',
    flat:'3D is unavailable. Explore the windows below.', denied:'Immersion unavailable. Showing the 3D preview.', silent:'Audio unavailable.'},
  es: {entry:'Espacial', title:'La capilla', exit:'Salir', ambo:'Ambón', altar:'Altar', center:'Mirar al altar',
    hint:'Arrastra para mirar alrededor o usa las flechas.', loading:'Abriendo la capilla…',
    flat:'3D no disponible. Explora las vidrieras.', denied:'Mostrando la vista previa 3D sin inmersión.', silent:'Audio no disponible.'},
  pl: {entry:'Przestrzeń', title:'Kaplica', exit:'Wyjdź', ambo:'Ambona', altar:'Ołtarz', center:'Spójrz na ołtarz',
    hint:'Przeciągnij lub użyj strzałek, aby się rozejrzeć.', loading:'Otwieranie kaplicy…',
    flat:'Widok 3D niedostępny. Obejrzyj witraże.', denied:'Widok immersyjny niedostępny. Wyświetlamy podgląd 3D.', silent:'Dźwięk niedostępny.'},
  tl: {entry:'Spatial', title:'Ang kapilya', exit:'Lumabas', ambo:'Ambon', altar:'Altar', center:'Humarap sa altar',
    hint:'I-drag o gamitin ang mga arrow key para tumingin sa paligid.', loading:'Binubuksan ang kapilya…',
    flat:'Hindi magamit ang 3D. Tingnan ang mga bintana.', denied:'Hindi magamit ang immersive mode. Ipinapakita ang 3D preview.', silent:'Hindi magamit ang audio.'},
};
const lessons = {ambo:'gospel', altar:'gifts'} as const;

export function SpatialEntry() {
  const {locale,units} = useLanguage();
  const labels = copy[locale];
  const entry = useRef<HTMLButtonElement|null>(null);
  const tour = useRef<ReturnType<typeof createTour>|null>(null);
  const currentCue = useRef<TourState|null>(null);
  function command(action:TourAction) {
    if(action==='start'){
      stop();setStation(null);setPlaying(null);setSilent(false);setReading(false);
    }
    tour.current?.action(action);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const preview = useRef<Chapel | null>(null);
  const available = useRef<boolean | undefined>(undefined);
  const active = useRef<XRSession | null>(null);
  const attempt = useRef(0);
  const clip = useRef<HTMLAudioElement | null>(null);
  const [mode,setMode] = useState<'loading'|'preview'|'flat'|'denied'>('loading');
  const [station,setStation] = useState<Station | null>(null);
  const [playing,setPlaying] = useState<Station | null>(null);
  const [silent,setSilent] = useState(false);
  const [pane,setPane]=useState({title:'',playing:false});
  const [guide,setGuide]=useState<TourState|null>(null);
  const [reading,setReading]=useState(false);
  const [turned,setTurned] = useState(false);

  function transcript(place: Station) {
    const id = lessons[place];
    return locale === 'en' ? recordings[id].segments[0].text :
      units.flatMap(unit=>unit.lessons).find(lesson=>lesson.id===id)?.summary ?? '';
  }
  function stop() {
    const audio = clip.current;
    clip.current = null;
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
  }
  function select(place: Station) {
    const toggleOff = clip.current?.dataset.place === place && !clip.current.paused;
    stop();
    setStation(place); setPlaying(null); setSilent(false);
    preview.current?.highlight(place, labels[place] + ' · ' + transcript(place));
    if (locale !== 'en' || toggleOff) return;
    const audio = new Audio(import.meta.env.BASE_URL + recordings[lessons[place]].segments[0].file);
    audio.dataset.place = place;
    clip.current = audio;
    setPlaying(place);
    audio.onended = () => {if (clip.current === audio) setPlaying(null)};
    void audio.play().catch(() => {
      if (clip.current === audio) {setSilent(true); setPlaying(null)}
    });
  }
  function release() {
    ++attempt.current;
    tour.current?.dispose();
    tour.current=null;
    currentCue.current=null;
    stop();
    const session = active.current;
    active.current = null;
    if (session) void session.end().catch(()=>{});
    preview.current?.dispose();
    preview.current = null;
  }
  function close() {
    release();
    dialog.current?.close();
    entry.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    let current = true;
    navigator.xr?.isSessionSupported('immersive-vr').then(value=>{
      if (current) available.current = value;
    }).catch(()=>{});
    return ()=>{current=false; release()};
  },[]);

  async function open(trigger:HTMLButtonElement,guided=false) {
    const panel = dialog.current, mount = surface.current;
    if (!panel || !mount || panel.open) return;
    entry.current=trigger;
    const token = ++attempt.current;
    const isCurrent = () => token === attempt.current;
    // Safari requires transient user activation. Start the request on the
    // original button click, before loading Three or awaiting any work.
    const immersive = !!navigator.xr && available.current !== false;
    const request = async () => {
      if (!immersive) return null;
      try {
        const session = await navigator.xr!.requestSession('immersive-vr',{optionalFeatures:['layers']});
        if (!isCurrent()) {void session.end().catch(()=>{}); return null}
        active.current = session;
        session.addEventListener('end',()=>{
          // Let the renderer finish releasing its XR framebuffer first.
          queueMicrotask(()=>{
            if (isCurrent() && active.current === session) {active.current = null; close()}
          });
        },{once:true});
        return session;
      } catch {return null}
    };
    const pending = request();
    setGuide(null);setReading(false);
    setStation(null); setPlaying(null); setTurned(false); setSilent(false); setMode('loading');
    setPane({title:'',playing:false});
    const windowOptions={
      command,
      sections:units.map(unit=>({title:unit.title,ids:unit.lessons.map(l=>l.id)})),
      titles:Object.fromEntries(units.flatMap(unit=>unit.lessons.map(l=>[l.id,l.title]))),
      start(){stop();setStation(null);setPlaying(null);setSilent(false)},
      status(title:string,playing:boolean){setPane({title,playing})},
      error(){setSilent(true)},
    };
    panel.showModal();
    // Keep playback in the original click, even when loading 3D takes time.
    tour.current=createTour(next=>{
      currentCue.current=next;
      setGuide(next);
      preview.current?.syncTour(next);
    });
    if(guided) command('start');
    try {
      const {createChapel} = await import('./chapel');
      if (!isCurrent()) return;
      const chapel = createChapel(mount,select,setTurned,windowOptions);
      preview.current = chapel;
      if(currentCue.current) chapel.syncTour(currentCue.current);
      setMode('preview');
      const session = await pending;
      if (!isCurrent()) return;
      if (session) {
        try {await chapel.enter(session,labels,close)}
        catch {
          if (!isCurrent()) return;
          active.current = null;
          await session.end().catch(()=>{});
          if (!isCurrent()) return;
          // A failed layer setup can leave the renderer at headset resolution.
          // Restore a clean browser view, including normal pointer controls.
          chapel.dispose();
          preview.current = createChapel(mount,select,setTurned,windowOptions);
          if(currentCue.current) preview.current.syncTour(currentCue.current);
          setMode('denied');
        }
      } else if (immersive) setMode('denied');
    } catch {
      if (!isCurrent()) return;
      // Invalidate an outstanding request if the GPU or lazy chunk failed.
      ++attempt.current;
      const session=active.current;
      active.current=null;
      if(session) void session.end().catch(()=>{});
      preview.current?.dispose();
      preview.current=null;
      setMode('flat');
    }
  }

  return <>
    <button className="spatial-entry" onClick={e=>open(e.currentTarget)} aria-haspopup="dialog">
      <svg viewBox="0 0 30 24" width="26" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M3 8Q4 4 15 4t12 4q3 10-3 11c-4 1-5-4-9-4s-5 5-9 4Q0 18 3 8Z"/><path d="M7 9q2-1.6 6-1.6" strokeLinecap="round"/>
      </svg>{labels.entry}
    </button>
    <button className="home-tour" lang="en" onClick={e=>open(e.currentTarget,true)} aria-haspopup="dialog">
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4z" fill="currentColor" strokeLinejoin="round"/>
      </svg>Guided tour{locale==='en'?'':' · EN'}
    </button>
    {createPortal(<dialog ref={dialog} className="spatial-chapel" aria-label={labels.title}
      onCancel={e=>{e.preventDefault(); close()}} onKeyDown={e=>{
        if (preview.current?.key(e.key)) e.preventDefault();
      }}>
      <div className="chapel-surface" ref={surface} />
      {mode==='flat' && <div className="chapel-plates" aria-hidden="true">
        {(guide?[-1,0,1].map(offset=>units.flatMap(u=>u.lessons)[(guide.index+offset+28)%28].id):['gospel','consecration','gifts']).map(id=><img key={id} alt="" src={import.meta.env.BASE_URL+'windows/'+id+'.webp'}/>)}
      </div>}
      <div className="chapel-bar">
        <h2>{guide?'Through Sacred Light':labels.title}</h2>
        <button onClick={close}>{labels.exit} <span aria-hidden="true">×</span></button>
      </div>
      <div className="chapel-dock">
        {guide ? <div className="tour-console" lang="en">
          <div className="tour-heading" aria-live="polite">
            <small>Part {guide.part+1} of 4 · {guide.chapter}</small>
            <strong>{guide.complete?'Tour complete':String(guide.index+1).padStart(2,'0')+' / 28   ·   '+units.flatMap(u=>u.lessons)[guide.index].title}</strong>
          </div>
          <div className="tour-track" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} className={i<=guide.index?'lit':''}/>)}</div>
          {guide.error && <p role="alert">The recording couldn’t load. Select Retry.</p>}
          {reading && <div className="tour-script" key={guide.index}>{guide.text}</div>}
          <div className="tour-row">
            <button disabled={!guide.index} aria-label="Previous window" onClick={()=>command('previous')}>‹</button>
            <button className="tour-toggle" onClick={()=>command('toggle')}>{guide.complete?'Replay':guide.error?'Retry':guide.playing?'Pause':'Resume'}</button>
            <button disabled={guide.index===27} aria-label="Next window" onClick={()=>command('next')}>›</button>
            <button onClick={()=>command('stop')}>End tour</button>
          </div>
          <div className="tour-links">
            <button aria-pressed={reading} onClick={()=>setReading(!reading)}>{reading?'Hide script':'Read along'}</button>
            {(mode==='preview'||mode==='denied') && <button onClick={()=>preview.current?.recenter()}>Face window</button>}
          </div>
        </div> : <>
        {station && <div className="spatial-transcript" aria-live="polite">
          <h3>{labels[station]}</h3><p>{transcript(station)} {silent && labels.silent}</p>
        </div>}
        {!station && !pane.title && <p role="status">{mode==='preview' ? labels.hint : labels[mode]}</p>}
        {pane.title && <button className={silent?"window-action audio-error":"window-action"} onClick={()=>preview.current?.toggleWindow()}>
          <span aria-hidden="true">{pane.playing?'Ⅱ':'▶'}</span>{pane.title} · EN {silent && labels.silent}
        </button>}
        <div className="chapel-choices">
          {mode!=='loading' && <button className="tour-entry" lang="en" onClick={()=>command('start')}>
            <span aria-hidden="true">▶</span> Guided tour{locale==='en'?'':' · EN'}
          </button>}
          {(['ambo','altar'] as const).map(place=><button key={place} aria-pressed={station===place}
            onClick={()=>select(place)}>{locale==='en' && <span aria-hidden="true">{playing===place?'Ⅱ':'▶'}</span>}{labels[place]}</button>)}
          {turned && <button aria-label={labels.center} onClick={()=>preview.current?.reset()}>⟲</button>}
        </div>
        </>}
      </div>
    </dialog>,document.body)}
  </>;
}
