import {Fragment,useLayoutEffect,useRef,type RefObject} from 'react';
import {chapterIcon,type ChapterInfo} from '../data/chaptersData';

export function BattleTimeline({chapter,currentStep,zone,railRef,activeRef}:{chapter:ChapterInfo;currentStep:number;zone:string;railRef:RefObject<HTMLDivElement>;activeRef:RefObject<HTMLDivElement>}){
 const cursor=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{
  const rail=railRef.current;
  const place=()=>{const node=activeRef.current,mark=cursor.current;if(!node||!mark)return;const first=!mark.dataset.x;mark.style.transition=first?'none':'';mark.style.left=`${node.offsetLeft+node.offsetWidth/2}px`;mark.dataset.x=String(currentStep);if(first){void mark.offsetWidth;mark.style.transition='';}};
  place();const observer=new ResizeObserver(place);if(rail)observer.observe(rail);return()=>observer.disconnect();
 },[chapter.id,chapter.steps,currentStep,railRef,activeRef]);
 const active=chapter.steps.find(n=>n.step===currentStep),frame=!!active&&['grass','center','badge'].includes(active.type);
 return <div className="battle-timeline tl-rail">
  <span className="tl-zone" title={zone}>{zone}</span>
  <div ref={railRef} className="timeline" onWheel={e=>{if(railRef.current)railRef.current.scrollLeft+=e.deltaY||e.deltaX;}}>
   {chapter.steps.map((node,index)=>{const kind=node.type==='grass'?'wild':node.type==='red'?'fight':node.type==='center'?'heal':node.type==='badge'?'gym':'misc',done=node.step<currentStep,current=node.step===currentStep;
    return <Fragment key={node.step}>{index>0&&<i className={`tl-link${node.step<=currentStep?' on':''}`}/>}
     <div ref={current?activeRef:undefined} className={`tl-node ${kind}${done?' done':''}${current?' current':''}`} title={`Step ${node.step}: ${node.name}`}>
      {kind==='wild'?<img className="tl-grass" src="/assets/ui/tallgrass-icon.png" alt="Tall Grass"/>:kind==='heal'?<img src="/assets/ui/pokecenter.png" alt="Pokémon Center"/>:kind==='gym'?<img src={chapterIcon(chapter)} alt="Badge"/>:kind==='misc'&&!done?'?':null}
     </div></Fragment>;
   })}
   <b ref={cursor} className={`tl-cursor${frame?' frame':''}`} aria-hidden="true"/>
  </div>
  <span className="tl-count">{Math.min(currentStep,chapter.totalSteps)}/{chapter.totalSteps}</span>
 </div>;
}
