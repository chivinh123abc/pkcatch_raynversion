import BOUNDS from '../../data/spriteBounds.json';
import TITLE from '../../data/titlePresentation.json';
import {getPokemonSpriteUrl} from '../../data/pokemonData';
import {runTitleVisual} from './titleReference';

const bounds=Object.fromEntries(Object.entries(BOUNDS).map(([key,value])=>['/'+key,value]));
/** Native decorative choreography with an isolated clock/DOM lifetime; never consumes gameplay RNG. */
export function startTitleScene(field:HTMLElement,count:number,reduced:boolean) {
  return runTitleVisual(field,{pool:TITLE.pool,bounds,src:getPokemonSpriteUrl,count,reduced});
}
