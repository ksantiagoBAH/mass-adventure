import angel from './angel.webp';
import {Shelf} from './Shelf';
import {useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {useLanguage} from '../Language';
import {WindowArt} from '../WindowArt';
import './prayer.css';
import readerStyles from './EmbeddedReader.css?inline';

export type Devotion = 'rosary' | 'chaplet' | 'mysteries' | 'prayers';
const destinations = [
  {id: 'rosary', art: 'rosary', label: 'The Rosary'},
  {id: 'chaplet', art: 'mercy', label: 'Divine Mercy'},
  {id: 'mysteries', art: 'memorial', label: 'Mysteries'},
  {id: 'prayers', art: 'thanksgiving', label: 'Prayer library'},
] as const;

function devotionFromHash(): Devotion {
  return destinations.find(d => d.id === location.hash.split('/')[1])?.id ?? 'rosary';
}

// The accompanying Rosary app has its own document. Carry the book palette into
// its same-origin reading view without resetting playback on a theme change.
function styleReader(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  if (!doc) return;
  const style = doc.createElement('style');
  style.textContent = readerStyles;
  doc.head.appendChild(style);
  syncPalette(frame);
  doc.documentElement.style.setProperty('--angel', 'url("'+new URL(angel,document.baseURI).href+'")');
  let media:HTMLVideoElement|HTMLImageElement|null=null;
  function fit(){
    if(!media)return;
    const ratio='videoWidth' in media?media.videoWidth/media.videoHeight:media.naturalWidth/media.naturalHeight;
    const wing=(media.clientWidth-media.clientHeight*(ratio||2))/2;
    const panel=media.parentElement;
    if(!panel)return;
    panel.style.setProperty('--wing',Math.max(0,wing-1)+'px');
    panel.style.setProperty('--panel-height',media.clientHeight+'px');
  }
  const observer=new ResizeObserver(fit);
  let text:HTMLElement|null=null;
  // A recording may have silence before the first word or after the last.
  function syncBoundary(event:Event){
    const audio=event.target as HTMLAudioElement;
    if(!text||!audio.closest('.reading-panel'))return;
    if(audio.currentTime===0)text.scrollTop=0;
    else if(audio.ended||audio.duration-audio.currentTime<1)text.scrollTop=text.scrollHeight;
  }
  doc.addEventListener('seeked',syncBoundary,true);
  doc.addEventListener('ended',syncBoundary,true);
  const follow=new MutationObserver(()=>{
    const word=text?.querySelector('.spoken');
    if(!text||!word)return;
    const box=text.getBoundingClientRect(),line=word.getBoundingClientRect();
    if(line.bottom>box.bottom||line.top<box.top){
      text.scrollTop+=line.top-box.top-box.height*.3;
    }
  });
  const syncSession = () => {
    const nextText=doc.querySelector<HTMLElement>('.prayer-pages .prayer-text');
    if(text!==nextText){
      follow.disconnect();
      text=nextText;
      if(text){
        text.tabIndex=0;
        text.setAttribute('aria-label','Prayer words');
        follow.observe(text,{attributes:true,attributeFilter:['class'],subtree:true});
      }
    }
    const next=doc.querySelector<HTMLVideoElement|HTMLImageElement>('.visual-panel .sacred-media :is(video,img)');
    if(next!==media){
      observer.disconnect();
      media?.removeEventListener('loadedmetadata',fit);
      media?.removeEventListener('load',fit);
      media=next;
      if(media){
        observer.observe(media);
        media.addEventListener('loadedmetadata',fit);
        media.addEventListener('load',fit);
      }
    }
    frame.classList.toggle('in-prayer', !!doc.querySelector('.embedded.meditating'));
  };
  new MutationObserver(syncSession).observe(doc.body, {childList:true, subtree:true});
  syncSession();

}

function syncPalette(frame: HTMLIFrameElement) {
  const root = frame.contentDocument?.documentElement;
  if (!root) return;
  const palette = getComputedStyle(frame);
  for (const property of ['--paper', '--ink', '--muted-ink', '--line', '--cinnabar', '--gilt']) {
    root.style.setProperty(property, palette.getPropertyValue(property));
  }
  root.style.colorScheme = document.body.dataset.readingTheme === 'dark' ? 'dark' : 'light';
}

export default function Prayer({headingRef}: {headingRef: RefObject<HTMLHeadingElement | null>}) {
  const {t, locale} = useLanguage();
  const [devotion, setDevotion] = useState(devotionFromHash);
  const [online,setOnline]=useState(navigator.onLine);
  useEffect(()=>{
    function update(){setOnline(navigator.onLine)}
    window.addEventListener('online',update);
    window.addEventListener('offline',update);
    return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)};
  },[]);
  const [headerHeight, setHeaderHeight] = useState(100);
  const reader = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const onHash = () => setDevotion(devotionFromHash());
    window.addEventListener('hashchange', onHash);
    const header = document.querySelector('#root>header');
    const measure = () => setHeaderHeight(header?.getBoundingClientRect().height ?? 100);
    measure();
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    const theme = new MutationObserver(() => {
      if (reader.current) syncPalette(reader.current);
    });
    theme.observe(document.body, {attributes: true, attributeFilter: ['data-reading-theme']});
    return () => {
      window.removeEventListener('hashchange', onHash);
      observer.disconnect();
      theme.disconnect();
    };
  }, []);

  return <section className="prayer-space" style={{minHeight: `max(650px, calc(100dvh - ${headerHeight}px - 16px))`}}>
    <div className="prayer-space-heading">
      <div>
        <p className="eyebrow">{t('PRAY · A QUIET MOMENT WITH GOD')}</p>
        <h1 ref={headingRef} tabIndex={-1}>{t('Make room for prayer.')}</h1>
        <a className="acts-quick" href="#acts" lang="en">How to pray with ACTS →</a>
      </div>
      <a className="prayer-fullscreen-link" href={`../rosary/#${devotion}`} target="_blank" rel="noreferrer">
        {t('Open full screen')} <span aria-hidden="true">↗</span>
      </a>
    </div>
    {locale !== 'en' && <p className="prayer-language-note">{t('Guided prayers and narration are currently in English.')}</p>}
    <nav className="prayer-tabs" aria-label={t('Choose a prayer')}>
      {destinations.map(d => <button key={d.id} aria-current={devotion === d.id ? 'page' : undefined}
        onClick={() => {setDevotion(d.id); location.hash = `prayer/${d.id}`;}}>
        <WindowArt id={d.art} decorative sizes="88px"/>
        {t(d.label)}
      </button>)}
    </nav>
    {devotion==='prayers'?<Shelf/>:!online?<div className="companion-row" lang="en">
      <p>The guided player needs a connection.</p><a href="#prayer/prayers">Read prayers offline →</a>
    </div>:<iframe ref={reader} key={devotion} className="prayer-frame" src={`../rosary/?embedded=1#${devotion}`}
      onLoad={event => styleReader(event.currentTarget)}
      title={t('Guided prayer') + ': ' + t(destinations.find(d => d.id === devotion)!.label)} allow="fullscreen"/>}
  </section>;
}
