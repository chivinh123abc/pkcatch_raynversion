import type {PokemonInstance} from '../../types/game';
import {getPokemonSpecies} from '../../data/pokemonData';
import {pokemonRarity} from '../presentation/pokemonRarity';
/** Native Team.Ce: species tie-breakers keep regular/shiny peers together in species sorts. */
export function comparePc(a:PokemonInstance,b:PokemonInstance,sort:string){
 const dex=a.speciesId-b.speciesId,level=b.level-a.level;
 const stats=(m:PokemonInstance)=>Math.round(Object.values(getPokemonSpecies(m.speciesId).baseStats).reduce((x,y)=>x+y,0)*(m.isShiny?1.1:1));
 switch(sort){
  case 'number':return dex||level;
  case 'name':return getPokemonSpecies(a.speciesId).name.localeCompare(getPokemonSpecies(b.speciesId).name,'en')||level;
  case 'level':return level||dex;
  case 'rank':{
   // Native rankOf: missing historical rank is zero; no rank is manufactured.
   const rank=(m:PokemonInstance)=>Math.min(5,Math.max(0,Math.floor(+(m as PokemonInstance&{rank?:number}).rank!||0)));
   return rank(b)-rank(a)||level||dex;
  }
  case 'rarity':return pokemonRarity(b.speciesId).index-pokemonRarity(a.speciesId).index||dex;
  case 'stats':return stats(b)-stats(a)||level||dex;
  default:return (b.caughtAt||0)-(a.caughtAt||0);
 }
}
