import {useState,type RefObject} from 'react';

import './advent.css';

const weeks=[
 {date:'Nov 29',name:'First',x:19.6,y:48,gift:'Hope',meaning:'We light the first violet candle in hope. We trust that Christ will come again, even when we cannot see how things will turn out.',theme:'Stay awake',reading:'Mark 13:33–37',chapter:'mark/13',
  gospel:'A man goes away and leaves his servants in charge. Each has a job to do. Jesus asks us to keep watch, like the doorkeeper waiting for the master to return.',
  question:'What tends to take your attention away from the people in front of you?',
  practice:'Put your phone aside for one conversation today. Listen for something you might usually miss.'},
 {date:'Dec 6',name:'Second',x:40.1,y:38.7,gift:'Peace',meaning:'The second violet candle invites us to make peace. Turning back to God can begin with asking forgiveness and taking a first step toward reconciliation.',theme:'Prepare the way',reading:'Mark 1:1–8',chapter:'mark/1',
  gospel:'In the wilderness, John the Baptist invites people to turn their lives toward God. He points beyond himself to Jesus, who will baptize with the Holy Spirit.',
  question:'Is there a conversation you’ve been putting off that might make room for peace?',
  practice:'Think of one person you have hurt. If it is safe to reach out, offer a simple apology without defending yourself.'},
 {date:'Dec 13',name:'Third',x:60.2,y:38.7,gift:'Joy',meaning:'The rose candle marks the joy of knowing Christ is near. Even in a hard week, we can rejoice that God is with us.',theme:'Rejoice',reading:'John 1:6–8, 19–28',chapter:'john/1',
  gospel:'John comes to tell people about the light. He tells them that someone they do not yet recognize is already among them. This is Gaudete Sunday. Gaudete means “rejoice.”',
  question:'Who helped you notice a little light during a difficult time?',
  practice:'Light the rose candle and send that person a note. Tell them exactly what you remember.'},
 {date:'Dec 20',name:'Fourth',x:81.3,y:48,gift:'Love',meaning:'The last violet candle reminds us of God’s love in sending Jesus. Like Mary, we can make room for that love and share it with someone else.',theme:'Make room',reading:'Luke 1:26–38',chapter:'luke/1',
  gospel:'The angel Gabriel tells Mary she will bear a son named Jesus. Mary asks how this can happen. She listens, then gives her yes to God.',
  question:'What question would you like to bring to God before you say yes?',
  practice:'Write down that question. Bring it to prayer or share it with your OCIA sponsor this week.'}
];
const choices=['Only the day Jesus was born','His birth and his return in glory','The beginning of Lent'];
export function Advent({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const [week,setWeek]=useState(0);
 const [answer,setAnswer]=useState<number>();
 const w=weeks[week];
 return <article className="advent" lang="en">
  <div className="ad-top"><a href="#year/advent">← Liturgical Year</a><span>Advent 2026 · Year B</span></div>
  <div className="ad-spread">
   <div className="ad-art">
    <div className="ad-wreath">
     <img src={import.meta.env.BASE_URL+'year/advent.webp'} alt="An evergreen wreath with three violet candles and one rose candle under the star of Bethlehem."/>
     {weeks.map((item,i)=><button key={item.name} aria-label={item.name+' Sunday of Advent · '+item.gift} aria-pressed={week===i} style={{left:item.x+'%',top:item.y+'%'}} onClick={()=>setWeek(i)}>
       {i<=week&&<svg viewBox="0 0 50 120" className="ad-fire" aria-hidden="true">
         <path fill="#ff9a25" d="M25 119C-24 94 22 41 25 1C32 48 79 99 25 119"/>
         <path fill="#ffed8a" d="M25 118C-5 94 27 58 25 23C35 63 62 104 25 118"/>
         <path fill="#fffde4" d="M25 117C4 102 26 71 26 47C30 76 48 102 25 117"/>
       </svg>}
       <span aria-hidden="true">{['I','II','III','IV'][i]}</span>
     </button>)}
    </div>
    <div className="ad-gifts">{weeks.map((item,i)=><button key={item.gift} aria-pressed={i===week} onClick={()=>setWeek(i)}>{item.gift}</button>)}</div>
    <p>Choose a candle to explore each Sunday.</p>
   </div>
   <div className="ad-copy">
    <h1 tabIndex={-1} ref={heading}>What is Advent?</h1>
    <p>Advent opens the Church year. Over four Sundays, we prepare to celebrate Jesus’ birth at Christmas and look forward to his return in glory.</p>
    <div className="ad-line"><span>✦</span></div>
    <div aria-live="polite" aria-atomic="true">
     <small>{w.name} Sunday · {w.date}</small>
     <h2>{w.gift}</h2>
     <p>{w.meaning}</p>
     <strong>{w.theme} · </strong>
     <a className="ad-reading" href={'https://bible.usccb.org/bible/'+w.chapter} target="_blank" rel="noreferrer">{w.reading} ↗</a>
     <p>{w.gospel}</p>
     <p className="ad-question">{w.question}</p>
     <details key={week}><summary>Try it this week</summary><p>{w.practice}</p></details>
    </div>
    <div className="ad-steps">
     <button disabled={!week} onClick={()=>setWeek(week-1)}>← Previous</button>
     {week===3?<a href="#jesus/nativity">The Nativity →</a>:<button onClick={()=>setWeek(week+1)}>Light the next candle →</button>}
    </div>
   </div>
  </div>
  <div className="ad-notes">
   <div><small>Look around at Mass</small>
    <h2>Why the change in color?</h2>
    <p>Violet vestments signal a time of preparation. On the third Sunday, the priest may wear rose, the color of the wreath’s third candle. It’s a moment of joy as Christmas draws near.</p>
    <p>Listen after the Kyrie. On Advent Sundays we leave out the <a href="#mass/gloria">Gloria</a>. When it returns at Christmas, listen for the words the angels sang at Jesus’ birth.</p>
    <p>One common tradition names the candles hope, peace, joy and love. At home, light one more candle each Sunday. As the light grows, pray together.</p>
    <blockquote>Come, Lord Jesus. Help me recognize you in the person who needs my time today. Amen.</blockquote>
    <p><a href="#acts">Explore the ACTS prayer guide →</a></p>
   </div>
   <div><small>Check your understanding</small><h2>Which two comings of Jesus do we remember in Advent?</h2>
    {choices.map((choice,i)=><button key={choice} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{choice}<span aria-hidden="true">{answer===i?(i===1?'✓':'↺'):'○'}</span></button>)}
    <p role="status">{answer===1?'Yes. We celebrate the birth of Jesus in Bethlehem and await his return in glory.':answer===0?'His birth is one part. What future event does Jesus ask us to watch for?':answer===2?'Lent prepares us for Easter. Think about what we celebrate at Christmas.':''}</p>
   </div>
  </div>
  <div className="ad-bottom"><a href="#lessons">← All lessons</a><a href="https://www.usccb.org/prayer-worship/liturgical-year/advent" target="_blank" rel="noreferrer">About Advent · USCCB ↗</a></div>
 </article>;
}
