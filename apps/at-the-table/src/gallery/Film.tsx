import jesusVoice from './voice/jesus.mp3';
import saintsVoice from './voice/saints.mp3';
import timing from './voice/timing.json';
import {StoryMotion} from './StoryMotion';
import {useEffect,useRef,useState} from 'react';
import {art,saints,scenes} from './stories';
import {Icon} from '../LessonExperience';

const gospel=[
  ['On a dusty road, Jesus asks his friends a question.', 'Who do people say he is?', 'Then the question becomes personal. Who do you say I am?', 'Peter speaks up. Jesus is the Messiah, the Son of the living God.'],
  ['In Bethlehem, shepherds seek a Savior.', 'They find a newborn in Mary’s arms.', 'This is the Incarnation. God became one of us.'],
  ['John baptizes Jesus in the Jordan.', 'The Spirit descends like a dove.', 'The Father calls Jesus his beloved Son.'],
  ['Waves break over the boat.', 'Terrified, the disciples turn to Jesus.', 'At his word, the wind dies down.', 'Who is this, that even the sea obeys him?'],
  ['On his last night with his friends, Jesus takes bread.', 'He gives thanks, breaks it, and places it in their hands.', 'He tells them that this is his body, given for them.', 'At every Mass, Catholics believe we receive this same Jesus in the Eucharist.'],
  ['By the next afternoon, those hands are nailed to a cross.', 'Mary and the beloved disciple stand near him.', 'Jesus sees them through his pain and entrusts them to each other.', 'He freely gives his life for us. Even here, love has the last word.'],
  ['At dawn on the third day, Mary Magdalene weeps outside an empty tomb.', 'A man speaks. She thinks he is the gardener.', 'Then he says her name. Mary.', 'She knows that voice. Jesus is alive.', 'She runs to tell the disciples. Now the question comes to us.', 'Who do you say he is?']
];
const witnesses=[
  ['Francis grew up surrounded by the fine cloth his father sold in Assisi.', 'Outside the city lived people with leprosy. Francis used to avoid them.', 'One day he drew near. In caring for them, he found a joy he had never known.', 'He gave up his wealth. Others came to share his life of simplicity.'],
  ['In a convent in Spain, Teresa sat down to pray. Her thoughts wandered.', 'For years she struggled to find the words to speak to God.', 'Gradually she came to understand prayer as time with a friend who loves us.', 'She took up her pen to help others find their way into that friendship.'],
  ['Across the ocean in Lima, a boy named Martin learned to care for wounds.', 'People judged him by the color of his skin.', 'As a Dominican brother, he welcomed the sick who could not afford care.', 'A broom in his hand reminds us that even the humblest work can become love.'],
  ['Monica knew the ache of watching someone she loved take a different path.', 'For years she prayed for her son Augustine.', 'In Milan, she saw him baptized.', 'Later, standing together at a window, mother and son spoke about heaven.'],
  ['Peter was a fisherman who left his nets to follow Jesus.', 'On the night Jesus was arrested, Peter denied knowing him three times.', 'After the Resurrection, they met again beside a charcoal fire.', 'Three times Jesus asked Peter if he loved him. Then he asked him to care for his flock.'],
  ['In Lisieux, Thérèse lived beside a sister who tested her patience.', 'She decided to smile at her, pray for her and help whenever she could.', 'One day the sister asked what made Thérèse so fond of her.', 'This was her little way. Ordinary kindness, offered to God.', 'What small act of love could you offer today?']
];

// Seconds in the final narration tracks, including breathing room between lines.
function sequence(people:typeof saints|typeof scenes,words:string[][],marks:number[][],duration:number,voice:string){
  const parts=people.map((person,i)=>({
    person,start:marks[i][0],end:marks[i+1]?.[0]??duration,
    lines:words[i].map((text,j)=>({at:marks[i][j],text}))
  }));
  return {parts,duration,voice};
}
const films={
  jesus:sequence(scenes,gospel,timing.jesus,122,jesusVoice),
  saints:sequence(saints,witnesses,timing.saints,140+28/60,saintsVoice)
};
const clock=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

export function Film({kind,from=0}:{kind:keyof typeof films;from?:number}){
  const {parts,duration,voice}=films[kind];
  const audio=useRef<HTMLAudioElement>(null);
  const [muted,setMuted]=useState(false);
  const [waiting,setWaiting]=useState(false);
  const [unavailable,setUnavailable]=useState(false);
  const modal=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [time,setTime]=useState(0);
  const [seekId,setSeekId]=useState(0);
  const finished=time>=duration;
  const i=parts.filter(p=>p.start<=time).length-1;
  const part=parts[i];
  const subtitle=part.lines.filter(l=>l.at<=time).at(-1)!.text;
  const seek=(value:number)=>{
    const next=value>=duration-.001?duration:value;
    if(audio.current&&!unavailable)audio.current.currentTime=next;
    if(finished||next===duration){audio.current?.pause();setPlaying(false)}
    setSeekId(v=>v+1);
    setTime(next);
  };
  // Start the persistent track directly from a gesture for mobile Safari.
  const play=()=>{
    setPlaying(true);
    if(!unavailable)void audio.current?.play().catch((err:DOMException)=>{
      if(err.name!=='AbortError')setUnavailable(true);
    });
  };
  const pause=()=>{audio.current?.pause();setPlaying(false)};
  const toggle=()=>{
    if(finished){seek(0);play()}
    else if(playing)pause();
    else play();
  };
  useEffect(()=>{
    if(!playing||finished||!open)return;
    const track=audio.current;
    let last=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now(),dt=(now-last)/1000;
      last=now;
      if(track&&!unavailable){
        if(track.seeking||track.readyState<1)return;
        if(track.ended||track.currentTime>=duration){
          track.pause();setPlaying(false);setTime(duration);
        }else setTime(track.currentTime);
      }else setTime(t=>Math.min(duration,t+dt));
    },50);
    const hide=()=>{if(document.hidden){track?.pause();setPlaying(false)}};
    document.addEventListener('visibilitychange',hide);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',hide)};
  },[playing,finished,duration,open,unavailable]);
  return <>
    <audio ref={audio} preload="none" muted={muted} src={voice}
      onWaiting={()=>setWaiting(true)} onPlaying={()=>setWaiting(false)}
      onError={()=>setUnavailable(true)}
      onPause={e=>{if(!e.currentTarget.ended&&!e.currentTarget.error&&e.currentTarget.paused)setPlaying(false)}}/>
    <button className="g-watch" onClick={()=>{seek(parts[from].start);setOpen(true);modal.current?.showModal();play()}}>
      <Icon name="play"/>{from?'Watch from here':'Watch the story'} <span>{clock(duration-parts[from].start)} · Narrated · CC</span>
    </button>
    <dialog className="g-film" aria-label="Narrated story with subtitles" ref={modal} onClose={()=>{pause();setOpen(false)}}
      onKeyDown={e=>{
        if(e.target instanceof HTMLInputElement)return;
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
          e.preventDefault();seek(parts[Math.min(parts.length-1,Math.max(0,i+(e.key==='ArrowRight'?1:-1)))].start);
        }
        if(e.code==='Space'&&e.target===modal.current){e.preventDefault();toggle()}
      }}>
      {open&&<>
        <div className="g-cinema" onClick={toggle}>
          {parts.map(({person,start,end},j)=><div key={person.id} className={i===j?'showing':''} aria-hidden={i!==j}>
            <div className="g-haze" style={{backgroundImage:'url('+art(person.image)+')'}}/>
            <div className="g-painting">
              <img src={art(person.image)} alt={person.alt}/>
              <StoryMotion seekId={seekId} active={i===j} key={person.id} id={person.id} time={time-start} duration={end-start} playing={playing&&!finished&&(!waiting||unavailable)}/>
            </div>
          </div>)}
        </div>
        <div className="g-filmtop"><span>{i+1} / {parts.length} · {kind==='saints'?'St. ':''}{part.person.title}</span>
          {unavailable?<small>Captions only</small>:<button className="g-sound" aria-label={muted?'Unmute narration':'Mute narration'} onClick={()=>setMuted(!muted)}>
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9h4l5-4v14l-5-4H3z"/>
              <path d={muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'}/>
            </svg>
          </button>}
          <button aria-label="Close story" onClick={()=>modal.current?.close()}>×</button></div>
        <div className="g-filmfoot">
          <p key={subtitle}>{subtitle}</p>
          <input aria-label="Story position" aria-valuetext={clock(time)} type="range" min="0" max={duration} step="any" value={time} onChange={e=>seek(Number(e.target.value))}/>
          <div><span>{clock(time)} / {clock(duration)}</span>
            <button aria-label="Previous scene" disabled={!i} onClick={()=>seek(parts[i-1].start)}>‹</button>
            <button onClick={toggle}>{finished?'Replay':playing?'Pause':'Play'}</button>
            <button aria-label="Next scene" disabled={i===parts.length-1} onClick={()=>seek(parts[i+1].start)}>›</button>
            <span>EN · CC</span>
          </div>
        </div>
      </>}
    </dialog>
  </>;
}
