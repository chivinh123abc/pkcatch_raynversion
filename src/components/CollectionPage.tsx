import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ALL_SPECIES, getPokemonSpecies } from '../data/pokemonData';
import { TYPE_COLORS } from '../data/typeChart';
import { useGameStore } from '../store/useGameStore';
import { PokemonInstance, PokemonType } from '../types/game';
import { PokemonDetails, PokemonSprite } from './PokemonDetails';
import { collectionMove, experiencePercent, totalStats } from './collectionUtils';
import {comparePc} from '../game/domain/pcSort';
import { RarityGlow } from './RarityGlow';
import { pokemonRarity } from '../game/presentation/pokemonRarity';
import { TypeBadge } from './TypeBadge';
import { FilterSelect } from './FilterSelect';
import { miniTeamSpriteScale } from '../game/presentation/miniTeam';
import { currentLevelCap } from '../game/domain/levelCap';
import {selectedRoster} from '../game/domain/teamSelection';
import {useCollectionDrag} from '../game/presentation/useCollectionDrag';
import {canEvolve as readyToEvolve,levelEvolutions,type EvolutionRecap} from '../game/domain/evolution';
import {EvolutionBatchDialog} from './EvolutionBatchDialog';
import {PcToolbar} from './PcToolbar';

type Tab = 'team' | 'pokedex';
const regions = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova'];

export function CollectionPage({ tab,onPreviewChapter }: { tab: Tab;onPreviewChapter?:(chapterId:string)=>void }) {
  const state=useGameStore();
  const { buddy, pokedexSeen, pokedexCaught, newCatchCard, partyPresets, activePartyPreset,badges,completedChapters,
    selectPartyPreset, depositPokemon, withdrawPokemon, movePartyMember, movePcPokemon } = state;
  const {party,pcBox}=selectedRoster(state);
  const reserved = new Set(state.dayCare.residents.map(entry => entry.uid));
  const availableInPc = reserved.size ? pcBox.filter(mon => !reserved.has(mon.uid)) : pcBox;
  const [query, setQuery] = useState('');
  const levelCap=currentLevelCap({badges,completedChapters});
  const [type, setType] = useState('');
  const [pcTypes,setPcTypes]=useState<PokemonType[]>([]);
  const [status, setStatus] = useState('all');
  const [shinyOnly, setShinyOnly] = useState(false);
  const [canEvolve, setCanEvolve] = useState(false);
  const [batch,setBatch]=useState<{count:number;rows:EvolutionRecap[]|null}|null>(null);
  const [sort, setSort] = useState('recent');
  const [descending, setDescending] = useState(true);
  const [notice, setNotice] = useState('');
  const [pendingSwap, setPendingSwap] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ id: number; uid?: string } | null>(null);
  const [dexOpen, setDexOpen] = useState(true);
  const [moreFilters, setMoreFilters] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null), teamSlots = useRef<HTMLDivElement>(null), miniTeam = useRef<HTMLDivElement>(null);
  const [mini, setMini] = useState({visible:false,left:0,width:0,top:60,height:0,mobile:false});
  useLayoutEffect(()=>{
    if(tab!=='team')return;
    let frame=0;
    const measure=()=>{
      frame=0;if(!section.current||!teamSlots.current||!miniTeam.current)return;
      const bounds=section.current.getBoundingClientRect(),slots=teamSlots.current.getBoundingClientRect();
      const top=document.querySelector('.replica-topbar')?.getBoundingClientRect().height||0;
      const next={visible:slots.top<top-slots.height*.25,left:bounds.left,width:bounds.width,top,height:miniTeam.current.offsetHeight,mobile:innerWidth<=640};
      setMini(previous=>Object.keys(next).every(key=>previous[key]===next[key])?previous:next);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
    const observer=new ResizeObserver(schedule);
    [section.current,teamSlots.current,miniTeam.current,document.querySelector('.replica-topbar')].forEach(element=>{if(element)observer.observe(element);});
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);measure();
    return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[tab]);
  const caught = new Set(pokedexCaught.filter(id => id >= 1 && id <= 151));
  const seen = new Set([...pokedexSeen, ...caught]);
  const owned = [...party, ...pcBox];
  const evolveAllCount=owned.filter(mon=>levelEvolutions(mon,owned).length>0).length;
  const shinyIds = new Set(owned.filter(mon => mon.isShiny).map(mon => mon.speciesId));
  const percent = caught.size / ALL_SPECIES.length * 100;
  const dexQuery = query.trim().toLowerCase();
  const dexNumber = dexQuery.match(/^(?:(?:no\.?|#)\s*)?(\d+)$/);
  const matches = (id: number) => {
    const species = getPokemonSpecies(id);
    return (dexNumber ? id === Number(dexNumber[1]) : species.name.toLowerCase().includes(dexQuery))
      && (!type || species.types.includes(type as PokemonType));
  };
  const box = useMemo(() => {
    const filtered = availableInPc.filter(mon => (!query.trim() || getPokemonSpecies(mon.speciesId).name.toLowerCase().includes(query.trim().toLowerCase()) || String(mon.speciesId)===query.trim()) && (!pcTypes.length || getPokemonSpecies(mon.speciesId).types.some(t=>pcTypes.includes(t))) && (!shinyOnly || mon.isShiny)
      && (!canEvolve || readyToEvolve(mon,owned,state.items)));
    if (sort === 'custom') return filtered;
    return filtered.sort((a,b)=>descending?comparePc(a,b,sort):-comparePc(a,b,sort));
  }, [availableInPc, party, state.items, query, pcTypes, shinyOnly, canEvolve, sort, descending]);
  const dex = ALL_SPECIES.filter(species => matches(species.id) && (!shinyOnly || shinyIds.has(species.id))
    && (status === 'all' || (status === 'caught' ? caught.has(species.id) : status === 'seen' ? seen.has(species.id) && !caught.has(species.id) : status === 'missing' ? !caught.has(species.id) : !seen.has(species.id))));
  const selectedMon = detail?.uid ? owned.find(mon => mon.uid === detail.uid) : undefined;
  const attempt = (action: () => boolean) => {
    const success = action();
    setNotice('');
    if (success) { setDetail(null); setPendingSwap(null); }
    return success;
  };
  const inspect = (id: number, uid?: string) => { setNotice(''); setDetail({ id, uid }); };
  const chooseTeam = (mon: PokemonInstance) => pendingSwap ? attempt(() => withdrawPokemon(pendingSwap, mon.uid)) : inspect(mon.speciesId, mon.uid);
  const dropOnSlot = (uid: string, index: number) => {
    if (pcBox.some(mon => mon.uid === uid)) return attempt(() => withdrawPokemon(uid, party[index]?.uid));
    const from = party.findIndex(mon => mon.uid === uid);
    if (from < 0 || from === index || index >= party.length) return;
    const direction = from < index ? 1 : -1;
    attempt(() => { for (let i = from; i !== index; i += direction) if (!movePartyMember(uid, direction)) return false; return true; });
  };
  useCollectionDrag(section,tab==='team',drop=>{if(drop.zone==='team'&&drop.index!==undefined)dropOnSlot(drop.uid,drop.index);else if(drop.zone==='pc'&&drop.source==='team')attempt(()=>depositPokemon(drop.uid));else if(drop.zone==='pc'&&drop.source==='pc'&&sort==='custom'&&drop.beforeUid)attempt(()=>movePcPokemon(drop.uid,drop.beforeUid!));});
  const types = <FilterSelect value={type} aria-label="Filter by type" onChange={event => { setType(event.target.value); }}><option value="">Types</option>{Object.keys(TYPE_COLORS).map(value => <option key={value}>{value}</option>)}</FilterSelect>;
  const shiny = <button className={`chip btn small replica-shiny-filter ${shinyOnly ? 'gold' : 'ghost'}`} aria-label="Shinies" aria-pressed={shinyOnly} onClick={() => { setShinyOnly(!shinyOnly);  }}><i className="shiny-mk" aria-hidden="true"/><span className="filter-label"> Shinies</span></button>;
  const evolveFilter = <button className={`chip btn small replica-evolve-filter ${canEvolve ? 'gold' : 'ghost'}`} aria-pressed={canEvolve} onClick={() => { setCanEvolve(!canEvolve);  }}>Can evolve</button>;
  const sortFilter = <select className="replica-sort" aria-label="Sort PC" value={sort} onChange={event => setSort(event.target.value)}><option value="recent">Recent</option><option value="number">Pokédex No.</option><option value="name">Name</option><option value="level">Level</option><option value="rarity">Rarity</option><option value="stats">Stats</option><option value="custom">Custom</option></select>;
  const reverseFilter = <button className="btn small ghost" aria-label="Reverse PC sort" onClick={() => setDescending(!descending)}>{descending ? '↓' : '↑'}</button>;
  const regionFilter = <FilterSelect aria-label="Pokédex region" defaultValue=""><option value="">Regions</option><option value="kanto">Kanto</option>{regions.slice(1).map(name => <option key={name} disabled>{name} · Locked</option>)}</FilterSelect>;
  const extraFilters = <>
    <button className="btn small ghost replica-more-filters" aria-label="More filters" aria-expanded={moreFilters} aria-controls="collection-extra-filters" onClick={() => setMoreFilters(!moreFilters)}>☷</button>
    {moreFilters && <div id="collection-extra-filters" className="replica-filter-popover" role="group" aria-label="Additional filters" onKeyDown={event => { if(event.key==='Escape'){setMoreFilters(false);event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('.replica-more-filters')?.focus();} }}>
      {types}{tab==='team'?<>{evolveFilter}{sortFilter}{reverseFilter}</>:regionFilter}
      <button className="btn small ghost" onClick={()=>setMoreFilters(false)}>Done</button>
    </div>}
  </>;
  const findSpace = () => { search.current?.focus(); search.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };

  return <section ref={section} className="collection-page" id={`screen-${tab}`} style={{'--mini-h':mini.visible?`${mini.height}px`:'0px','--topbar-h':`${mini.top}px`} as React.CSSProperties} aria-label={tab === 'team' ? 'Team and PC' : 'Pokédex'}>
    {tab === 'team' ? <>
      <div className="map-region team-panel" style={{ '--c': '#3b6fe0' } as React.CSSProperties}>
        <div className="map-head"><img src="/assets/items/poke-ball.png" alt="" /><h2>Team</h2><span className="replica-help" title="Drag a Pokémon from the PC into your team (or back) to swap them. On the road, changes take effect at the next Pokémon Center.">?</span>
          <div className="seg team-sets" aria-label="Saved teams">{Array.from({ length: 5 }, (_, index) => {
            const ids = index === activePartyPreset ? party.map(mon => mon.uid) : partyPresets[index];
            const lead = owned.find(mon => mon.uid === ids?.[0]);
            return <button key={index} className={index === activePartyPreset ? 'on' : ids ? '' : 'ts-free'} aria-pressed={index === activePartyPreset} aria-label={ids ? `Use team ${index + 1}` : `Save current team as Team ${index + 1}`} title={ids ? `Team ${index + 1}` : 'Save the current team in this slot'} onClick={() => attempt(() => selectPartyPreset(index))}>
              {lead && <span className="ts-lead"><PokemonSprite id={lead.speciesId} shiny={lead.isShiny} size={22} /></span>}{ids ? index + 1 : '+'}
            </button>;
          })}</div>
          <div className="map-sum team-avg">Average level <b>{Math.round(party.reduce((sum, mon) => sum + mon.level, 0) / Math.max(1, party.length))}</b></div>
        </div>
        <div ref={teamSlots} id="team-slots" className={`team-slots ${pendingSwap ? 'awaiting-swap' : ''}`}>
          {Array.from({ length: 6 }, (_, index) => {
            const mon = party[index];
            return mon ? <button className="slot filled" data-mon-drag={mon.uid} data-mon-source="team" data-team-slot={index} key={mon.uid} data-fainted={mon.currentHp <= 0 ? '' : undefined} draggable onDragStart={event => event.dataTransfer.setData('text/plain', mon.uid)} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); dropOnSlot(event.dataTransfer.getData('text/plain'), index); }} onClick={() => chooseTeam(mon)} aria-label={`Team ${getPokemonSpecies(mon.speciesId).name}, level ${mon.level}`}>
              <div className="slot-types">{getPokemonSpecies(mon.speciesId).types.map(value => <TypeBadge key={value} type={value} small/>)}</div>
              {buddy.uid === mon.uid && <span className="slot-buddy"><img src="/assets/items/love-ball.png" alt="Buddy" /></span>}
              <div className="replica-team-art"><PokemonSprite id={mon.speciesId} shiny={mon.isShiny} scale={3} /></div>
              <div className="name">{mon.nickname || getPokemonSpecies(mon.speciesId).name}{mon.isShiny && <> <i className="shiny-mk" role="img" aria-label="Shiny"/></>}</div><div className="lv" title="Move preview">Lv. {mon.level} · {collectionMove(mon)}</div>
              <div className="xpbar" role="progressbar" aria-label={`${getPokemonSpecies(mon.speciesId).name} EXP`} aria-valuenow={Math.round(experiencePercent(mon,levelCap))} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${experiencePercent(mon,levelCap)}%` }} /></div>
            </button> : <button className="slot empty" data-team-slot={index} key={`empty-${index}`} onClick={findSpace} aria-label={`Empty team slot ${index + 1}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); dropOnSlot(event.dataTransfer.getData('text/plain'), index); }}><span>Free slot</span><small>Pick a Pokémon from the PC</small></button>;
          })}
        </div>
      </div>
      <div ref={element=>{miniTeam.current=element;if(element)element.inert=!mini.visible;}} id="team-mini" className={`team-mini${mini.visible?' show':''}`} style={{left:mini.left,width:mini.width,top:mini.top}} aria-label="Compact team" aria-hidden={!mini.visible}>
        {Array.from({length:6},(_,index)=>{
          const mon=party[index];
          return mon?<button key={mon.uid} className="slot filled" data-mon-drag={mon.uid} data-mon-source="team" data-team-slot={index} aria-label={`Compact team ${getPokemonSpecies(mon.speciesId).name}, level ${mon.level}`} draggable onDragStart={event=>event.dataTransfer.setData('text/plain',mon.uid)} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();dropOnSlot(event.dataTransfer.getData('text/plain'),index);}} onClick={()=>inspect(mon.speciesId,mon.uid)}>
            <div className="w" style={{width:'100%',height:mini.mobile?38:84,display:'grid',placeItems:'center'}}><PokemonSprite id={mon.speciesId} shiny={mon.isShiny} scale={miniTeamSpriteScale(mon.speciesId,mini.mobile)}/></div>
            <div className="name">{getPokemonSpecies(mon.speciesId).name}{mon.isShiny&&<> <i className="shiny-mk" role="img" aria-label="Shiny"/></>}</div><div className="lv">Lv. {mon.level}</div>
            <div className="xpbar"><div style={{width:`${experiencePercent(mon,levelCap)}%`}}/></div>
          </button>:<div key={`compact-empty-${index}`} className="slot empty" data-team-slot={index} aria-label={`Empty compact team slot ${index+1}`} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();dropOnSlot(event.dataTransfer.getData('text/plain'),index);}}/>;
        })}
      </div>
      {pendingSwap && <div className="replica-swap-hint" role="status">Choose the team Pokémon to replace.<button className="btn small ghost" onClick={() => setPendingSwap(null)}>Cancel</button></div>}
      <PcToolbar search={search} query={query} setQuery={setQuery} types={pcTypes} setTypes={setPcTypes} shiny={shinyOnly} setShiny={setShinyOnly} evo={canEvolve} setEvo={setCanEvolve} sort={sort} setSort={setSort} descending={descending} reverse={()=>setDescending(!descending)} evolveCount={evolveAllCount} evolveDisabled={!!state.evolutionPresentation} evolveAll={()=>setBatch({count:evolveAllCount,rows:null})}/>
      <div id="pc-grid" className="pc-grid" aria-label="PC storage" onDragOver={event => event.preventDefault()} onDrop={event => { if (event.target !== event.currentTarget) return; const uid = event.dataTransfer.getData('text/plain'); if (party.some(mon => mon.uid === uid)) attempt(() => depositPokemon(uid)); }}>
        {!box.length && <p className="replica-empty">{availableInPc.length ? 'No matching Pokémon.' : 'The PC is empty. Pokémon caught while your team is full end up here.'}</p>}
        {box.map(mon => <button className="pc-cell" data-mon-drag={mon.uid} data-mon-source="pc" key={mon.uid} draggable onDragStart={event => event.dataTransfer.setData('text/plain', mon.uid)} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); event.stopPropagation(); const uid = event.dataTransfer.getData('text/plain'); if (party.some(mon => mon.uid === uid)) attempt(() => depositPokemon(uid)); else if (sort === 'custom') attempt(() => movePcPokemon(uid, mon.uid)); }} onClick={() => inspect(mon.speciesId, mon.uid)} aria-label={`PC ${getPokemonSpecies(mon.speciesId).name}, level ${mon.level}`} title={`${getPokemonSpecies(mon.speciesId).name} · Lv. ${mon.level}`}>
          <RarityGlow id={mon.speciesId}/>{readyToEvolve(mon,owned,state.items)&&<i className="pc-evo" aria-label="Can evolve">▲</i>}{buddy.uid === mon.uid && <img className="pc-buddy" src="/assets/items/love-ball.png" alt="Buddy" />}<div className="replica-pc-art"><PokemonSprite id={mon.speciesId} shiny={mon.isShiny} scale={2} /></div><span className="lvl">{mon.isShiny&&<i className="shiny-mk" role="img" aria-label="Shiny"/>}Lv. {mon.level}</span><div className="pc-xp"><div style={{ width: `${experiencePercent(mon,levelCap)}%` }} /></div>
        </button>)}
      </div>
    </> : <>
      <div className="map-region dex-hero" style={{ '--c': '#e3353b' } as React.CSSProperties}>
        <div className="map-head"><img src="/assets/sidebar/pok_dex.png" alt="" /><h2>Pokédex</h2><span className="replica-help" title="Track the Pokémon you have seen and caught.">?</span><div className="map-sum"><span>Seen <b>{seen.size}</b></span><span>✦ Shinies <b>{shinyIds.size}</b></span><span>Regions complete <b>{caught.size === ALL_SPECIES.length ? 1 : 0}/1</b></span></div></div>
        <div className="dex-hero-body"><div className="dex-ring" style={{ '--p': percent } as React.CSSProperties}><div><b>{percent < 10 ? percent.toFixed(1) : Math.round(percent)} %</b><small>{caught.size} / {ALL_SPECIES.length}</small></div></div>
          <div className="dex-hero-side"><div className="dex-reg-bars">{regions.map((name, index) => <div className={`replica-region-progress ${index ? 'locked' : ''}`} key={name}><b>{name}</b><div><i style={{ width: index ? 0 : `${percent}%` }} /></div><small>{index ? <img src="/assets/sidebar/padlock_pixel.svg" alt="Locked" /> : `${caught.size} / ${ALL_SPECIES.length}`}</small></div>)}</div>
            <div className="dex-last"><span>Latest catches</span><div>{[...caught].reverse().slice(0, 8).map(id => <button key={id} aria-label={`Latest catch ${getPokemonSpecies(id).name}`} onClick={() => inspect(id)}><PokemonSprite id={id} size={40} /></button>)}</div></div>
          </div>
        </div>
      </div>
      <div className="pc-sticky"><div className="pc-filters dex-filters"><input type="search" aria-label="Search Pokédex" placeholder="Name or number…" value={query} onChange={event => setQuery(event.target.value)} />
        <FilterSelect value={status} aria-label="Pokédex status" onChange={event => setStatus(event.target.value)}><option value="all">Status</option><option value="caught">Caught</option><option value="missing">Not caught</option><option value="seen">Seen, not caught</option><option value="unknown">Unknown</option></FilterSelect>{types}{regionFilter}{shiny}{extraFilters}
      </div></div>
      <div className="map-region dex-region replica-dex-region" style={{ '--c': '#e3353b', '--rc': '#e3353b' } as React.CSSProperties}>
        <button className="map-head replica-region-heading" onClick={() => setDexOpen(!dexOpen)} aria-expanded={dexOpen}><h2>Kanto</h2><div className="map-sum">{ALL_SPECIES.length - caught.size} to go <b>{caught.size} / {ALL_SPECIES.length}</b><span className="replica-region-meter"><i style={{ width: `${percent}%` }} /></span>{dexOpen ? '▾' : '▸'}</div></button>
        {dexOpen && <div className="dex-grid">{!dex.length && <p className="replica-empty">No matching Pokémon.</p>}{dex.map(species => <button key={species.id} className={`dex-cell ${caught.has(species.id) ? 'caught' : seen.has(species.id) ? 'seen' : 'unknown'}`} onClick={() => inspect(species.id)} aria-label={`Number ${species.id}, ${seen.has(species.id) ? species.name : 'unknown'}, ${caught.has(species.id) ? 'caught' : 'not caught'}`}>
          <RarityGlow id={species.id}/><span className="replica-dex-owned">{caught.has(species.id) && <img src="/assets/items/poke-ball.png" alt="Caught" />}</span><div className="replica-dex-art"><PokemonSprite id={species.id} shiny={shinyOnly} scale={2} unknown={!seen.has(species.id)} /></div><div className="num">No. {String(species.id).padStart(3, '0')}</div><div className="nm">{seen.has(species.id) ? species.name : '???'}</div>
        </button>)}</div>}
      </div>
      {regions.slice(1).map(name => <div className="map-region dex-locked-region" key={name}><h2>{name}</h2><span><img src="/assets/sidebar/padlock_pixel.svg" alt="" />Region locked ▾</span></div>)}
    </>}
    <p className="replica-collection-notice" role="status">{notice}</p>
    {detail && !newCatchCard && <PokemonDetails speciesId={detail.id} level={selectedMon?.level} shiny={selectedMon?.isShiny??(tab==='pokedex'&&shinyOnly)} mon={selectedMon} onClose={() => setDetail(null)} onPreviewChapter={onPreviewChapter}/>}
    {batch&&<EvolutionBatchDialog count={batch.count} rows={batch.rows} onClose={()=>setBatch(null)} onConfirm={()=>{const rows=state.evolveAllByLevel();setBatch(rows.length?{count:rows.length,rows}:null);}}/>}
  </section>;
}
