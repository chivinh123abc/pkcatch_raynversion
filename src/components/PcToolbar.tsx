import {useEffect,useRef,useState,type RefObject} from 'react';
import type {PokemonType} from '../types/game';
import {TypeBadge} from './TypeBadge';

const typeOrder:PokemonType[]=['Normal','Fire','Water','Grass','Electric','Ice','Fighting','Poison','Ground','Flying','Psychic','Bug','Rock','Ghost','Dragon','Dark','Steel','Fairy'];
type Props={search:RefObject<HTMLInputElement>;query:string;setQuery:(v:string)=>void;types:PokemonType[];setTypes:(v:PokemonType[])=>void;shiny:boolean;setShiny:(v:boolean)=>void;evo:boolean;setEvo:(v:boolean)=>void;sort:string;setSort:(v:string)=>void;descending:boolean;reverse:()=>void;evolveCount:number;evolveDisabled:boolean;evolveAll:()=>void};

/** Native PC filter structure: desktop order via CSS, mobile sort/filter popover. */
export function PcToolbar(p:Props){
  const root=useRef<HTMLDivElement>(null),[more,setMore]=useState(false),[typeOpen,setTypeOpen]=useState(false);
  const count=p.types.length+Number(p.evo);
  const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 640px)').matches);
  useEffect(()=>{const media=matchMedia('(max-width: 640px)'),change=()=>setMobile(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  useEffect(()=>{
    const click=(e:MouseEvent)=>{const target=e.target as Element;if(root.current?.contains(target)&&target.closest('.pc-more-btn'))return;if(!root.current?.contains(target)){setMore(false);setTypeOpen(false);}else{if(!target.closest('.pc-more'))setMore(false);if(!target.closest('.type-dd'))setTypeOpen(false);}};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMore(false);setTypeOpen(false);}};
    document.addEventListener('click',click);document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('click',click);document.removeEventListener('keydown',key);};
  },[]);
  const pills=[...(p.query.trim()&&!mobile?[{key:'q',label:<>« {p.query.trim()} »</>,clear:()=>p.setQuery('')}]:[]),...p.types.map(type=>({key:type,label:<TypeBadge type={type}/>,clear:()=>p.setTypes(p.types.filter(t=>t!==type))})),...(p.shiny&&!mobile?[{key:'shiny',label:<><i className="shiny-ico"/> Shinies</>,clear:()=>p.setShiny(false)}]:[]),...(p.evo?[{key:'evo',label:<>Can evolve</>,clear:()=>p.setEvo(false)}]:[])];
  return <div ref={root} className="pc-sticky">
    <div className="pc-filters">
      <input ref={p.search} id="pc-search" type="search" placeholder="Search a Pokémon…" autoComplete="off" aria-label="Search PC" value={p.query} onChange={e=>p.setQuery(e.target.value)}/>
      <button id="pc-shiny" className={`chip btn small ghost replica-shiny-filter${p.shiny?' on':''}`} title="Shinies" aria-label="Shinies" aria-pressed={p.shiny} onClick={()=>p.setShiny(!p.shiny)}><i className="shiny-ico"/><span className="chip-l"> Shinies</span></button>
      <button id="pc-evo-all" className="btn small gold" hidden={!p.evolveCount} aria-label={`Evolve all (${p.evolveCount})`} title="Evolves at once every Pokémon ready to evolve by level" disabled={p.evolveDisabled} onClick={p.evolveAll}>▲ <span className="full">Evolve all ({p.evolveCount})</span><span className="short">{p.evolveCount}</span></button>
      <button className={`chip btn small ghost pc-more-btn${more||count?' on':''}`} title="Sort and filter" aria-label="Sort and filter" aria-expanded={more} aria-controls="pc-more" onClick={()=>setMore(!more)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h8M15 5h2M3 10h2M9 10h8M3 15h10M17 15h0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="13" cy="5" r="2" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="7" cy="10" r="2" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="15" cy="15" r="2" fill="none" stroke="currentColor" strokeWidth="2"/></svg><b hidden={!count}>{count||''}</b></button>
      <div id="pc-more" className={`pc-more${more?' open':''}`}>
        <div className="type-dd"><button id="pc-type-btn" className={`chip btn small ghost${p.types.length?' on':''}`} aria-label="Filter by type" aria-expanded={typeOpen} onClick={()=>setTypeOpen(!typeOpen)}>Types{p.types.length?` (${p.types.length}) `:' '}<span>▾</span></button><div id="pc-type-pop" className="type-pop" hidden={!typeOpen}>{typeOrder.map(type=><button key={type} className={p.types.includes(type)?'on':''} aria-pressed={p.types.includes(type)} onClick={()=>p.setTypes(p.types.includes(type)?p.types.filter(t=>t!==type):[...p.types,type])}><TypeBadge type={type}/></button>)}</div></div>
        <button id="pc-evo" className={`chip btn small ghost replica-evolve-filter${p.evo?' on':''}`} aria-pressed={p.evo} onClick={()=>p.setEvo(!p.evo)}>Can evolve</button>
        <div className="pc-sortbox replica-sortbox"><select id="pc-sort" className="replica-sort" aria-label="Sort PC" value={p.sort} onChange={e=>p.setSort(e.target.value)}>{[['recent','Recent'],['number','Pokédex No.'],['name','Name'],['level','Level'],['rank','Rank'],['rarity','Rarity'],['stats','Stats'],['custom','Custom']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button id="pc-dir" className="btn small ghost" title="Reverse order" aria-label="Reverse PC sort" onClick={p.reverse}>{p.descending?'↓':'↑'}</button></div>
      </div>
    </div>
    <div id="pc-active" className="pc-active" hidden={!pills.length}>{pills.map(item=><button key={item.key} className={`pill${p.types.includes(item.key as PokemonType)?' type-pill':''}`} onClick={item.clear}>{item.label}<i>✕</i></button>)}{pills.length>1&&<button className="pill clear" onClick={()=>{p.setQuery('');p.setTypes([]);p.setShiny(false);p.setEvo(false);}}>Clear all</button>}</div>
  </div>;
}
