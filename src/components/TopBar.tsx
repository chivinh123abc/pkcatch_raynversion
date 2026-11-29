import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { getItemSpriteUrl, getPokemonSpriteUrl } from '../data/pokemonData';

export const TopBar: React.FC = () => {
  const {
    trainerName,
    trainerSprite,
    trainerTag,
    pokedexCaught,
    money,
    tokens,
    saveGame,
    topToastBanner,
  } = useGameStore();

  return (
    <header className="topbar replica-topbar">
      <div className="tb-prof has-new">
        <span className="tr-face side-av"><span className="tr-win"><img src={`/assets/trainers/still/${trainerSprite}.png`} alt={`Trainer ${trainerSprite === 'leaf' ? 'Leaf' : 'Red'}`} /></span></span>
        <span className="tb-who"><b><span className="side-name">{trainerName}</span><small className="tag">{trainerTag}</small></b><small><span className="tb-dexl">Pokédex </span><em>{new Set(pokedexCaught).size} / 151</em></small></span>
      </div>
      <div className="side-wallet"><div className="side-money"><b><span className="wallet-amount">{money.toLocaleString()}</span> ₽</b></div><div className="side-money tb-cur" title="Coins"><img src="/assets/ui/coin-case.png" alt="Coins" /><b>{tokens.toLocaleString()}</b></div></div>
      <span className="tb-sep" />
      <div className="tb-acts">
        <button className="tb-save" onClick={() => saveGame()} title="Save game" aria-label="Save game"><img src="/assets/ui/floppy-native.svg" alt="" /><span className="l">Save</span><i className="dot replica-save-dot" /></button>
        <button className="tb-opt side-opt side-gear" title="Options" aria-label="Settings"><i className="gear-ic" aria-hidden="true" /></button>
      </div>
      {topToastBanner && <div className="top-toast-banner replica-toast" role="status">{topToastBanner.iconSpeciesId && <img src={getPokemonSpriteUrl(topToastBanner.iconSpeciesId)} alt="" />}<span>{topToastBanner.text}</span></div>}
    </header>
  );
};
