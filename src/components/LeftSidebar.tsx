import { currentChapter as getCurrentChapter } from '../game/data/chapterSelectors';
import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { chapterIcon } from '../data/chaptersData';
import type { Activity } from './ActivityPage';

function NavButton({label,icon,active=false,count=0,locked=false,onClick,children,...props}:{label:string;icon:string;active?:boolean;count?:number;locked?:boolean;onClick?:()=>void;children?:React.ReactNode}&React.ButtonHTMLAttributes<HTMLButtonElement>){
  return <button {...props} className={`side-nav-btn${active?' active':''}${locked?' locked':''}${props.className?` ${props.className}`:''}`} aria-disabled={locked||undefined} onClick={()=>{if(!locked)onClick?.();}}>
    <span className="ic"><img src={`/assets/sidebar/${icon}`} alt="" className="pixel-art" /></span><span className="l">{label}</span>
    {count>0&&<span className="sidebar-collection-unread" aria-hidden="true">{count}</span>}{children}
  </button>;
}
function initialGroups():Record<string,boolean>{try{return JSON.parse(localStorage.getItem('pc-nav-open')||'{}')||{};}catch{return {};}}
export const LeftSidebar: React.FC<{ onOpenCollection: (tab: 'team' | 'pokedex') => void; onOpenActivity: (activity: Activity) => void; activeView: 'adventure' | 'progress' | 'team' | 'pokedex' | Activity; onShowAdventure: () => void; onResumeAdventure: () => void }> = ({ onOpenCollection, onOpenActivity, activeView, onShowAdventure, onResumeAdventure }) => {
  const {chapterRun,currentChapterId,currentStep,sidebarExpPopup,pokedexCaught,dexNotifiedSpecies,teamReviewedUids,party,pcBox,completedChapters,isBattling}=useGameStore();
  const currentChapter=getCurrentChapter({currentChapterId,chapterRun});
  const [activeTab,setActiveTab]=useState<'progress'|'team'|'pokedex'|'shop'|'achievements'>('progress');
  const [groups,setGroups]=useState(initialGroups),nav=useRef<HTMLElement>(null);
  const finaleComplete = currentChapterId === 'kanto-14' && !isBattling && completedChapters.includes(currentChapterId);
  const pct=finaleComplete ? 100 : Math.max(0,Math.round(((currentStep-1)/currentChapter.totalSteps)*100));
  const teamNew=new Set([...party,...pcBox].filter(mon=>mon.isShiny&&!mon.ot&&(mon.caughtAt||0)>0&&!teamReviewedUids.includes(mon.uid)).map(mon=>mon.uid)).size;
  const dexNew=new Set(pokedexCaught.filter(id=>!dexNotifiedSpecies.includes(id))).size;
  const toggle=(key:string)=>setGroups(old=>{const next={...old,[key]:!old[key]};if(!matchMedia('(max-width:640px)').matches)try{localStorage.setItem('pc-nav-open',JSON.stringify(next));}catch{}return next;});
  // Native App.S: fit overflowing labels, with an 80% minimum.
  useEffect(()=>{const root=nav.current;if(!root)return;let frame=0;const fit=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const range=document.createRange();root.querySelectorAll<HTMLElement>('.l').forEach(label=>{label.style.fontSize='';range.selectNodeContents(label);const width=range.getBoundingClientRect().width;if(!label.clientWidth||width<=label.clientWidth-.5)return;const scale=Math.max(.8,(label.clientWidth-1)/width);label.style.fontSize=`${(parseFloat(getComputedStyle(label).fontSize)*scale).toFixed(1)}px`;});});};const observer=new ResizeObserver(fit);observer.observe(root);fit();return()=>{observer.disconnect();cancelAnimationFrame(frame);};},[activeView,groups]);
  const openProgress=()=>{setActiveTab('progress');onShowAdventure();};
  const handleOpenMap=()=>activeView==='adventure'?openProgress():onResumeAdventure();
  return <aside className="game-sidebar w-56 shrink-0 flex flex-col gap-2 select-none font-game">
    <button onClick={handleOpenMap} id="side-chapter" aria-label={activeView==='adventure'?'Open current adventure progress':'Resume current adventure'} className={`adv-trigger side-chap${activeView==='adventure'?' on-adventure':''}`}>
      <span className="side-chap-top"><span className="ac-bdg"><img src={chapterIcon(currentChapter)} alt="" className="pixel-art" /></span><span className="ac-t"><small className="replica-chapter-region">{currentChapter.region} · Chapter {currentChapter.chapterNumber}</small><b className="replica-chapter-name">{currentChapter.name}</b></span><span className="ac-car" aria-hidden="true">▾</span></span>
      <span className="side-gauge"><i style={{width:`${pct}%`}} /></span><span className="side-chap-foot"><span className="replica-chapter-step">Step {currentStep} / {currentChapter.totalSteps} · <b>{pct} %</b></span><span className="replica-chapter-level">{currentChapter.recommendedLevel}</span></span>
    </button>
    <nav ref={nav} className="side-nav" aria-label="Main navigation">
      <NavButton label="Progress" icon="progress.png" active={activeView==='progress'} onClick={openProgress}/>
      <div className="relative">
        {sidebarExpPopup&&<span className="sidebar-exp-pop absolute -top-3.5 right-3 text-emerald-400 font-pixel text-xs font-black drop-shadow pointer-events-none z-30">{sidebarExpPopup}</span>}
        <NavButton label="Team/PC" aria-label="Team/PC" icon="team_pc.png" data-notification="team" active={activeView==='team'} count={activeView==='team'?0:teamNew} onClick={()=>{setActiveTab('team');onOpenCollection('team');}}/>
      </div>
      <NavButton label="Pokédex" aria-label="Pokédex" icon="pok_dex.png" data-notification="pokedex" active={activeView==='pokedex'} count={activeView==='pokedex'?0:dexNew} onClick={()=>{setActiveTab('pokedex');onOpenCollection('pokedex');}}/>
      <div className={`nav-grp${groups.activities?' open':''}`} data-grp="activities">
        <NavButton label="Activities" icon="activities.png" className="nav-grp-h" aria-expanded={!!groups.activities} aria-controls="nav-grp-activities" onClick={()=>toggle('activities')}><span className="nav-chev" aria-hidden="true"/></NavButton>
        <div className="nav-grp-in" id="nav-grp-activities" ref={e=>{if(e)e.inert=!groups.activities;}}><div>
          <NavButton label="Day Care" icon="day_care.png" active={activeView==='day-care'} onClick={()=>onOpenActivity('day-care')}/>
          <NavButton label="Game Corner" icon="game_corner.png" active={activeView==='game-corner'} onClick={()=>onOpenActivity('game-corner')}/>
          <NavButton label="Raids" icon="raids.png" active={activeView==='raids'} onClick={()=>onOpenActivity('raids')} locked={!completedChapters.includes('kanto-14')} title={!completedChapters.includes('kanto-14')?"Raids open once you've beaten the Kanto League.":undefined}/>
          <NavButton label="Underground" icon="underground.png" locked title="Further along in the adventure"/>
        </div></div>
      </div>
      <div className={`nav-grp${groups.social?' open':''}`} data-grp="social">
        <NavButton label="Social" icon="social.png" className="nav-grp-h" aria-expanded={!!groups.social} aria-controls="nav-grp-social" onClick={()=>toggle('social')}><span className="nav-chev" aria-hidden="true"/></NavButton>
        <div className="nav-grp-in" id="nav-grp-social" ref={e=>{if(e)e.inert=!groups.social;}}><div><NavButton label="Friends" icon="friends.png"/><NavButton label="Trades" icon="trades.svg"/></div></div>
      </div>
      <NavButton label="Shop" icon="shop.png" active={activeTab==='shop'} onClick={()=>setActiveTab('shop')}/>
      <NavButton label="Achievements" icon="achievements.png" active={activeTab==='achievements'} onClick={()=>setActiveTab('achievements')}/>
    </nav>
  </aside>;
};
