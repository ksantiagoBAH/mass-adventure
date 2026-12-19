import type {RefObject} from 'react';
import {WindowArt} from './WindowArt';

type GuideProps={
  heading:RefObject<HTMLHeadingElement|null>;
  label:string;
  title:string;
  intro:string;
  art:string;
};

export default function GuideHeading({heading,label,title,intro,art}:GuideProps){
  return <div className="page-heading guide-heading">
    <div>
      <p className="eyebrow">{label}</p>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
    </div>
    <div className="guide-window">
      <WindowArt id={art} decorative sizes="(max-width: 540px) 88px, 164px"/>
    </div>
    <p>{intro}</p>
  </div>;
}
