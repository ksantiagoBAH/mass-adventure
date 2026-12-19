import {useLanguage} from './Language';
import {glassDescriptions} from './glassDescriptions';
import './Windows.css';

type Props={
  id:string;
  decorative?:boolean;
  lazy?:boolean;
  /** Rendered width for small windows. The gallery always uses the original. */
  sizes?:string;
};

export function WindowArt({id,decorative=false,lazy=false,sizes='200px'}:Props){
  const {locale}=useLanguage();
  const base=import.meta.env.BASE_URL+'windows/';
  const original=base+id+'.webp';
  return <span className="lancet">
    <img alt={decorative?'':glassDescriptions[id][locale]} src={original}
      srcSet={decorative ? `${base}small/${id}.webp 256w, ${original} 533w` : undefined}
      sizes={decorative ? (lazy?'auto, ':'')+sizes : undefined}
      loading={lazy?'lazy':'eager'} width="533" height="714" draggable={false}/>
  </span>;
}
