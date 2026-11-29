import { useEffect, useRef } from 'react';
import { startTitleScene } from '../game/presentation/titleScene';

export function TitleField() {
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mobile=matchMedia('(max-width: 640px)'), motion=matchMedia('(prefers-reduced-motion: reduce)');
    let stop=()=>{};
    const start=()=>{stop();if(field.current)stop=startTitleScene(field.current,mobile.matches?14:30,motion.matches);};
    start();mobile.addEventListener('change',start);motion.addEventListener('change',start);
    const entries:Animation[]=[];
    if(!motion.matches){
      const title=field.current?.closest('.title-fx');
      const logo=title?.querySelector('.ti-logo'),menu=title?.querySelector('.ti-menu');
      if(logo)entries.push(logo.animate([{transform:'translateY(-40px) scale(.9)',opacity:0},{transform:'translateY(4px) scale(1.02)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,1.4,.4,1)',fill:'both'}));
      if(menu)entries.push(menu.animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:650,easing:'ease-out',fill:'both'}));
    }
    return()=>{stop();entries.forEach(a=>a.cancel());mobile.removeEventListener('change',start);motion.removeEventListener('change',start);};
  },[]);
  return <div className="ti-field" aria-hidden="true" ref={field}/>;
}
