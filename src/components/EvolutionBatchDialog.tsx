import {useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {getPokemonSpecies} from '../data/pokemonData';
import type {EvolutionRecap} from '../game/domain/evolution';
import {PokemonSprite} from './PokemonSprite';

export function EvolutionBatchDialog({count,rows,onConfirm,onClose}:{count:number;rows:EvolutionRecap[]|null;onConfirm:()=>void;onClose:()=>void}){
 const root=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;
  const siblings=[...(document.querySelector('.game-shell')?.children||[])].filter(el=>el!==root.current).map(el=>({el:el as HTMLElement,inert:(el as HTMLElement).inert}));siblings.forEach(({el})=>el.inert=true);document.body.style.overflow='hidden';
  dialog.current?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();close.current();}if(event.key!=='Tab')return;const buttons=[...dialog.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')],first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}};
  document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=overflow;siblings.forEach(({el,inert})=>el.inert=inert);if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector<HTMLInputElement>('#screen-team input')?.focus({preventScroll:true});};
 },[]);
 const fresh=rows?.filter(row=>row.isNew).length||0;
 return createPortal(<div ref={root} className="replica-modal-backdrop evolution-batch" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
  <div ref={dialog} className={`modal${rows?' dexcard-modal oc-modal':''}`} role="dialog" aria-modal="true" aria-labelledby="evolution-batch-title">
   <div className="modal-body">{rows?<>
    <div className="dc-head"><h2 id="evolution-batch-title">Evolutions</h2><div className="dc-sum"><button className="dc-x" aria-label="Close" onClick={onClose}><i className="dc-x-ic"/></button></div></div>
    <div className="oc-sec"><h4>{rows.length===1?'1 Pokémon evolved':`${rows.length} Pokémon evolved`}<em>{fresh>0&&<><b>{fresh}</b> new in the Pokédex</>}</em></h4><div className="oc-grid">{rows.map((row,index)=><div key={row.uid} className={`oc-tile evo-recap${row.isNew?' is-new':''}`} style={{animationDelay:`${index*60}ms`}}>
     {row.isNew&&<span className="new">NEW</span>}<div className="sprbox" style={{height:56}}><PokemonSprite id={row.to} shiny={row.shiny} scale={1.25}/></div><span className="evo-from" title={getPokemonSpecies(row.from).name}><div className="sprbox" style={{height:26}}><PokemonSprite id={row.from} shiny={row.shiny} scale={.6}/></div></span>
    </div>)}</div></div>
   </>:<p id="evolution-batch-title" style={{fontSize:17,margin:'4px 0'}}>Evolve {count} Pokémon?</p>}</div>
   <div className={`modal-actions ${rows?'solo':'duo'}`}>{rows?<button className="btn gold" onClick={onClose}>Awesome!</button>:<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn gold" onClick={onConfirm}>Evolve</button></>}</div>
  </div>
 </div>,document.querySelector('.game-shell')||document.body);
}
