import {getPokemonSpecies} from '../../data/pokemonData';
import type {PokemonInstance,StepNode} from '../../types/game';

export function isVeiledEncounter(node:StepNode,speciesId:number):boolean {
  return node.type==='grass'&&!!(node.veil?.ids?.includes(speciesId)||node.veil?.types?.some(type=>getPokemonSpecies(speciesId).types.some(t=>t.toLowerCase()===type)));
}
export function encounterName(mon:PokemonInstance):string {
  return mon.veiled ? getPokemonSpecies(mon.speciesId).types.includes('Ghost')?'Ghost':'Invisible shape' : getPokemonSpecies(mon.speciesId).name;
}
export function veilMessage(mon:PokemonInstance,ending=false):string {
  const ghost=getPokemonSpecies(mon.speciesId).types.includes('Ghost');
  return ending ? ghost?"The Ghost fades away… You'd need something to see it.":'The invisible thing slips away… You would need something to see it.' : ghost?"A Ghost appeared! Can't make out what it is…":'Something invisible blocks your way…';
}
