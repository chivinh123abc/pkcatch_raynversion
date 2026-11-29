import type {SystemContext} from './context';
import type {GameState} from '../domain/GameState';
import {evolutionEdges,evolutionBlocked,evolvedPokemon,levelEvolutions} from '../domain/evolution';

export function createEvolutionActions({set,get,runtime}:SystemContext):Pick<GameState,'beginEvolution'|'commitEvolution'|'finishEvolution'|'queueLevelEvolutions'|'evolveAllByLevel'>{
  const owned=()=>[...get().party,...get().pcBox];
  const commit=(key:number)=>{
    const state=get(),request=state.evolutionPresentation;if(!request||request.key!==key||request.committed)return false;
    // Eligibility was checked when proposing; native evolveMon commits the
    // reserved choice at reveal, rather than rerunning the family gate mid-FX.
    const mon=owned().find(m=>m.uid===request.uid);if(!mon||mon.speciesId!==request.from)return false;
    const next=evolvedPokemon(mon,request.to);
    set({party:state.party.map(m=>m.uid===mon.uid?next:m),pcBox:state.pcBox.map(m=>m.uid===mon.uid?next:m),pokedexCaught:[...new Set([...state.pokedexCaught,request.to])],pokedexSeen:[...new Set([...state.pokedexSeen,request.to])],evolutionPresentation:{...request,committed:true}});
    get().saveGame(true);return true;
  };
  return{
    evolveAllByLevel:()=>{
      const state=get();if(state.evolutionPresentation)return[];
      let pool=owned();const initial=pool.filter(mon=>levelEvolutions(mon,pool).length).map(mon=>mon.uid),caught=new Set(state.pokedexCaught),seen=new Set(state.pokedexSeen),rows:import('../domain/evolution').EvolutionRecap[]=[];
      // Native snapshots eligible Pokemon once, then walks each one's level chain.
      // It never spends stones, invokes trade evolution, or plays one cinematic per step.
      for(const uid of initial){let mon=pool.find(mon=>mon.uid===uid)!,from=mon.speciesId,isNew=false,edge=levelEvolutions(mon,pool)[0];
        while(edge){isNew||=!caught.has(edge.to);mon=evolvedPokemon(mon,edge.to);caught.add(edge.to);seen.add(edge.to);pool=pool.map(m=>m.uid===uid?mon:m);edge=levelEvolutions(mon,pool)[0];}
        if(mon.speciesId!==from)rows.push({uid,from,to:mon.speciesId,shiny:mon.isShiny,isNew});
      }
      if(rows.length){const byUid=new Map(pool.map(mon=>[mon.uid,mon]));set({party:state.party.map(mon=>byUid.get(mon.uid)!),pcBox:state.pcBox.map(mon=>byUid.get(mon.uid)!),pokedexCaught:[...caught],pokedexSeen:[...seen],evolutionQueue:state.evolutionQueue.filter(uid=>!initial.includes(uid))});get().saveGame(true);}
      return rows;
    },
    beginEvolution:(uid,to,item)=>{
      if(get().evolutionPresentation)return false;
      const state=get(),mon=owned().find(m=>m.uid===uid);if(!mon)return false;
      const edge=evolutionEdges(mon.speciesId).find(e=>e.to===to);if(!edge||evolutionBlocked(mon,to,owned())||edge.item==='link-cable')return false;
      if(edge.level?mon.level<edge.level:!edge.item||edge.item!==item||!(state.items[item]>0))return false;
      const key=runtime.nextId();set({evolutionPresentation:{key,uid,from:mon.speciesId,to,shiny:mon.isShiny,committed:false},evolutionQueue:state.evolutionQueue.filter(id=>id!==uid)});
      // Native useItem commits before its cinematic; manual level evolution commits at reveal.
      if(edge.item){if(!commit(key)){set({evolutionPresentation:null});return false;}set(s=>({items:{...s.items,[edge.item!]:s.items[edge.item!]-1}}));get().saveGame(true);}
      return true;
    },
    commitEvolution:commit,
    finishEvolution:key=>{if(get().evolutionPresentation?.key===key)set({evolutionPresentation:null});},
    queueLevelEvolutions:uids=>{const pool=owned();set(s=>({evolutionQueue:[...new Set([...s.evolutionQueue,...uids.filter(uid=>{const mon=pool.find(m=>m.uid===uid);return mon&&levelEvolutions(mon,pool).length>0;})])]}));},
  };
}
