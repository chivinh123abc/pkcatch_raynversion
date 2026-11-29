import {useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {getPokemonArtUrl,getPokemonSpecies} from '../data/pokemonData';
import {TYPE_COLORS} from '../data/typeChart';
import type {PokemonInstance} from '../types/game';
const keys:Record<number,string>={144:'artikodin',145:'electhor',146:'sulfura',150:'mewtwo',151:'mew'};
export function LegendReplay({id,mon,onClose}:{id:number;mon?:PokemonInstance;onClose:()=>void}){
 const root=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  let stop=()=>{},cancelled=false;const host=root.current!,species=getPokemonSpecies(id);
  const params=new URLSearchParams({player:'1',mon:keys[id],ver:'full',title:`${id===151?'Mythical':'Legendary'} Pokémon${mon?` · Lv. ${mon.level}`:''}`,name:species.name,type:species.types[0],typec:TYPE_COLORS[species.types[0]],zone:mon?.where||''});
  if(species.types[1]){params.set('type2',species.types[1]);params.set('typec2',TYPE_COLORS[species.types[1]]);}
  const size=()=>{const w=Math.min(innerWidth,innerHeight*16/9);host.style.width=`${w}px`;host.style.height=`${w*9/16}px`;};size();
  const key=(e:KeyboardEvent)=>{e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&e.key==='Escape')close.current();};
  document.addEventListener('keydown',key,true);document.addEventListener('keyup',key,true);window.addEventListener('resize',size);
  const timer=setTimeout(()=>close.current(),40000);
  void import('../game/presentation/legendIntroReference').then(({runLegendIntro})=>{if(!cancelled)stop=runLegendIntro(host,{params:params.toString(),sprite:(n:number)=>getPokemonArtUrl(n,false),onDone:()=>!cancelled&&close.current()});}).catch(error=>{console.warn('Legendary replay failed',error);if(!cancelled)close.current();});
  return()=>{cancelled=true;stop();clearTimeout(timer);document.removeEventListener('keydown',key,true);document.removeEventListener('keyup',key,true);window.removeEventListener('resize',size);};
 },[id,mon?.uid]);
 return createPortal(<div className="legend-intro replay" role="dialog" aria-label="Legendary appearance" onPointerDown={()=>close.current()}><div className="native-intro-player" ref={root}/></div>,document.body);
}
