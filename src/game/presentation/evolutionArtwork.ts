import {getPokemonArtUrl,getPokemonSpriteUrl} from '../../data/pokemonData';
import {giftSpriteGlow} from '../../utils/giftSpriteGlow';
import {fieldImages} from './fieldImages';

const colors=new Map<string,Promise<string|null>>();
export function evolutionGlow(url:string){
 let value=colors.get(url);if(!value){value=giftSpriteGlow(url,undefined) as Promise<string|null>;colors.set(url,value);}return value;
}
/** Decode before opening LinkFx, which otherwise displays an empty root while awaiting its palettes. */
export async function warmEvolutionArtwork(ids:number[],shiny:boolean){
 const urls=[...new Set(ids.map(id=>getPokemonArtUrl(id,shiny)))];
 const stills=[...new Set(ids.map(id=>getPokemonSpriteUrl(id,shiny)))];
 await fieldImages([...urls,...stills]);await Promise.all(stills.map(evolutionGlow));
}
