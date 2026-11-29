import {useLayoutEffect,useRef,useState} from 'react';
import type {PokemonInstance} from '../../types/game';
/** Native monDetail.gn: quartic fill, cross each whole bar before showing the next level. */
export function useInspectExperience(mon:PokemonInstance,max:boolean){
 const target=max?1:mon.exp/mon.expToNextLevel;
 const [visual,setVisual]=useState({level:mon.level,percent:target*100});
 const current=useRef({uid:mon.uid,level:mon.level,percent:target*100,running:false});
 useLayoutEffect(()=>{
  const old=current.current;
  if(old.uid!==mon.uid){current.current={uid:mon.uid,level:mon.level,percent:target*100,running:false};setVisual({level:mon.level,percent:target*100});return;}
  const levels=Math.max(0,mon.level-old.level),start=old.percent/100,total=levels+target-start;
  if(Math.abs(total)<.00001)return;
  const duration=old.running?250:Math.min(1800,700+220*levels),at=performance.now();let frame=0,stopped=false;
  old.running=true;
  const tick=(now:number)=>{if(stopped)return;const t=Math.min(1,(now-at)/duration),value=start+total*(1-(1-t)**4),crossed=Math.min(levels,Math.floor(value));
   const next=t===1?{level:mon.level,percent:target*100}:{level:old.level+crossed,percent:Math.max(0,Math.min(100,(value-crossed)*100))};
   current.current={uid:mon.uid,...next,running:t<1};setVisual(next);if(t<1)frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);return()=>{stopped=true;cancelAnimationFrame(frame);};
 },[mon.uid,mon.level,mon.exp,mon.expToNextLevel,max]);
 return visual;
}
