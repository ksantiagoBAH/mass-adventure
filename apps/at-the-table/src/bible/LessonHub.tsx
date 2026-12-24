import {ActsLink} from '../prayer/Acts';
import {GalleryLinks} from '../gallery/Gallery';
import type {RefObject} from 'react';
import {useLanguage} from '../Language';
import {WindowArt} from '../WindowArt';
import type {Page} from '../study';
export default function LessonHub({onNavigate,headingRef,compact=false}:{onNavigate:(page:Page)=>void;headingRef?:RefObject<HTMLHeadingElement|null>;compact?:boolean}){
 const {t}=useLanguage();
 const lessons=[{page:'map' as Page,title:t('The Catholic Mass'),detail:t('Understand the celebration, its prayers, and your part in it.'),meta:t('28 guided lessons'),art:'consecration',label:t('Explore the Mass')},{page:'bible' as Page,title:t('Books of the Bible'),detail:t('Explore Scripture’s library through book discoveries and hands-on activities.'),meta:t('73 books · 4 activities'),art:'scripture',label:t('Explore the Bible')},{page:'journey' as Page,title:t('The OCIA journey'),detail:t('Learn about Christian initiation and the path you share with your parish.'),meta:t('Guidance & common questions'),art:'baptism',label:t('Explore OCIA')}];
 return <section id="paths" tabIndex={-1} className={`lesson-hub ${compact?'compact':'page'}`}>
  {compact?<div className="lesson-hub-heading"><p className="eyebrow">{t('LEARN · UNDERSTAND AND EXPLORE')}</p><h2>{t('Choose your learning path.')}</h2></div>:<div className="page-heading"><p className="eyebrow">{t('YOUR OCIA LEARNING SPACE')}</p><h1 ref={headingRef} tabIndex={-1}>{t('Faith, one lesson at a time.')}</h1><p>{t('Choose a subject to explore. Each has its own page, and you can return whenever you like.')}</p></div>}
  <GalleryLinks/>
  <div className="ly-pair"><a className="ly-card" href="#year" lang="en"><img src={import.meta.env.BASE_URL+'year/0.webp'} alt="" loading="lazy"/>The Liturgical Year<span>Explore the wheel →</span></a>
  <a className="ly-card" href="#advent" lang="en"><img src={import.meta.env.BASE_URL+'year/advent.webp'} alt="" loading="lazy"/>What is Advent?<span>Light the wreath →</span></a></div>
  <ActsLink/>
  <a className="sc-card" href="#sacraments" lang="en"><img src={import.meta.env.BASE_URL+'sacraments/2.webp'} alt="" loading="lazy"/><span><small>Signs of grace</small>The Seven Sacraments</span><b aria-hidden="true">→</b></a>
  <a className="sc-card" href="#session/lent" lang="en"><img src={import.meta.env.BASE_URL+'lent/desert.webp'} alt="" loading="lazy"/><span><small>Into the desert</small>What Is Lent?</span><b aria-hidden="true">→</b></a>
  <a className="sc-card" href="#session/stations" lang="en"><img src={import.meta.env.BASE_URL+'course/5.webp'} alt="" loading="lazy"/><span><small>The Way of the Cross</small>Stations of the Cross</span><b aria-hidden="true">→</b></a>
  <a className="sc-card" href="#session/vigil" lang="en"><img src={import.meta.env.BASE_URL+'vigil/1.webp'} alt="" loading="lazy"/><span><small>From darkness to light</small>Preparing for the Easter Vigil</span><b aria-hidden="true">→</b></a>
  <a className="sc-card" href="#session/holy-week" lang="en"><img src={import.meta.env.BASE_URL+'holy-week/1.webp'} alt="" loading="lazy"/><span><small>From palms to Easter</small>Holy Week</span><b aria-hidden="true">→</b></a>
  <div className="lesson-hub-grid">{lessons.map((lesson,index)=><button className="lesson-hub-card" key={lesson.page} onClick={()=>onNavigate(lesson.page)}><span className="lesson-hub-number" aria-hidden="true">{['I','II','III'][index]}</span><span className="hub-window"><WindowArt id={lesson.art} decorative lazy={compact}/></span><span className="eyebrow">{lesson.meta}</span><h2>{lesson.title}</h2><p>{lesson.detail}</p><strong>{lesson.label} →</strong></button>)}</div>
 </section>;
}
