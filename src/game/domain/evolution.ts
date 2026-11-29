import reference from '../../data/evolutionReference.json';
import {calculateStats,getPokemonSpecies} from '../../data/pokemonData';
import {pokemonFamily} from './buddy';
import type {PokemonInstance} from '../../types/game';

export interface EvolutionEdge {to:number;level?:number;item?:string}
export const evolutionEdges=(id:number):EvolutionEdge[]=>reference.evolutions[id]||[];
export const tradeEdge=(id:number)=>evolutionEdges(id).find(edge=>edge.item==='link-cable');
/** Native Game.Ge family-slot deficit, scoped to the open Kanto dex; keepDup is not enabled. */
function deficit(id:number,pool:Pick<PokemonInstance,'speciesId'>[],compact:boolean){
  const family=pokemonFamily(id).filter(id=>id<=151),head=family[0],counts=new Map<number,number>();
  for(const mon of pool)if(family.includes(mon.speciesId))counts.set(mon.speciesId,(counts.get(mon.speciesId)||0)+1);
  const branching=family.some(id=>evolutionEdges(id).length>1);let missing=0;
  const visit=(id:number):[number,boolean]=>{const children=evolutionEdges(id).map(edge=>visit(edge.to)),hasChild=children.some(child=>child[1]);
    const included=!(compact&&hasChild&&!(branching&&id===head));
    const free=children.reduce((sum,child)=>sum+child[0],0)+(included?1:0)+(id===head&&!compact?1:0)-(counts.get(id)||0);
    if(free<0)missing-=free;return[Math.max(0,free),hasChild||included];
  };visit(head);return missing;
}
export function evolutionBlocked(mon:PokemonInstance,to:number,owned:PokemonInstance[]){
  const pool=owned.filter(m=>m.isShiny===mon.isShiny);
  if(!pool.some(m=>m.uid!==mon.uid&&m.speciesId===to))return false;
  const rest=pool.filter(m=>m.uid!==mon.uid);
  return deficit(to,[...rest,{speciesId:to}],!mon.isShiny)>deficit(to,rest,!mon.isShiny);
}
export const levelEvolutions=(mon:PokemonInstance,owned:PokemonInstance[])=>evolutionEdges(mon.speciesId).filter(edge=>edge.level&&mon.level>=edge.level&&!evolutionBlocked(mon,edge.to,owned));
export const canEvolve=(mon:PokemonInstance,owned:PokemonInstance[],items:Record<string,number>)=>levelEvolutions(mon,owned).length>0||evolutionEdges(mon.speciesId).some(edge=>edge.item&&edge.item!=='link-cable'&&items[edge.item]>0&&!evolutionBlocked(mon,edge.to,owned));
export interface EvolutionRecap {uid:string;from:number;to:number;shiny:boolean;isNew:boolean}
/** Evolution keeps identity, EXP and provenance; native HP follows its previous ratio. */
export function evolvedPokemon(mon:PokemonInstance,to:number):PokemonInstance{
  const stats=calculateStats(getPokemonSpecies(to).baseStats,mon.level,mon.isShiny);
  return{...mon,speciesId:to,stats,maxHp:stats.hp,currentHp:Math.round(stats.hp*mon.currentHp/mon.maxHp)};
}
/** Only a confirmed trade receiver may apply this; it is never an item/level shortcut. */
export function receivedTradeEvolution(mon:PokemonInstance,owned:PokemonInstance[]){
  const edge=tradeEdge(mon.speciesId);return edge&&!evolutionBlocked(mon,edge.to,owned)?evolvedPokemon(mon,edge.to):mon;
}
